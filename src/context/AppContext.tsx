import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  CartItem,
  GymClient,
  OrderStatus,
  SiteContent,
  StoreOrder,
  SupplementProduct,
} from '../types';
import { DEFAULT_SITE_CONTENT } from '../data/defaultSiteContent';
import { DEFAULT_PRODUCTS } from '../data/defaultProducts';
import { DEFAULT_CLIENTS, DEFAULT_ORDERS } from '../data/defaultAdminData';
import { computeClientStatus, generateId, hashPasscode } from '../utils/helpers';

const STORAGE_KEYS = {
  site: '7df_site_content_v1',
  products: '7df_products_v1',
  clients: '7df_clients_v1',
  orders: '7df_orders_v1',
  cart: '7df_cart_v1',
  auth: '7df_admin_auth_v1',
};

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'error';
}

interface AppContextValue {
  siteContent: SiteContent;
  products: SupplementProduct[];
  clients: GymClient[];
  orders: StoreOrder[];
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isAdminAuth: boolean;
  loginAdmin: (passcode: string) => Promise<boolean>;
  logoutAdmin: () => void;

  // Toast
  toasts: ToastMessage[];
  showToast: (text: string, type?: ToastMessage['type']) => void;

  // Site content actions
  updateSiteContent: (content: SiteContent) => void;
  resetSiteContent: () => void;

  // Product actions
  addProduct: (product: Omit<SupplementProduct, 'id'>) => void;
  updateProduct: (product: SupplementProduct) => void;
  deleteProduct: (id: string) => void;
  resetProducts: () => void;

  // Cart actions
  addToCart: (productId: string, flavor: string, quantity?: number) => void;
  updateCartQty: (productId: string, flavor: string, quantity: number) => void;
  removeFromCart: (productId: string, flavor: string) => void;
  clearCart: () => void;
  cartCount: number;

  // Client actions
  addClient: (client: Omit<GymClient, 'id' | 'createdAt' | 'status'> & { status?: GymClient['status'] }) => GymClient;
  updateClient: (client: GymClient) => void;
  deleteClient: (id: string) => void;

  // Order actions
  createOrder: (order: Omit<StoreOrder, 'id' | 'createdAt'>) => StoreOrder;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  deleteOrder: (id: string) => void;

  // Backup / Restore
  importFullBackup: (data: Partial<{
    siteContent: SiteContent;
    products: SupplementProduct[];
    clients: GymClient[];
    orders: StoreOrder[];
  }>) => void;
  resetAllDemoData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [siteContent, setSiteContent] = useState<SiteContent>(() => {
    const loaded = loadJSON(STORAGE_KEYS.site, DEFAULT_SITE_CONTENT);
    const next: SiteContent = {
      ...DEFAULT_SITE_CONTENT,
      ...loaded,
      adminPasscodeHash: loaded.adminPasscodeHash || DEFAULT_SITE_CONTENT.adminPasscodeHash,
    };
    delete next.adminPasscode;
    if (next.email === 'contact@7daysfitnessbalasore.com') {
      next.email = 'contact@7daysfitness.netlify.app';
    }
    if (next.googleMapEmbedUrl?.includes('www.google.com/maps?q=')) {
      next.googleMapEmbedUrl = DEFAULT_SITE_CONTENT.googleMapEmbedUrl;
    }
    return next;
  });
  const [products, setProducts] = useState<SupplementProduct[]>(() =>
    loadJSON(STORAGE_KEYS.products, DEFAULT_PRODUCTS)
  );
  const [clients, setClients] = useState<GymClient[]>(() => {
    const loaded = loadJSON(STORAGE_KEYS.clients, DEFAULT_CLIENTS);
    return loaded.map((c) => ({ ...c, status: computeClientStatus(c.expiryDate, c.status) }));
  });
  const [orders, setOrders] = useState<StoreOrder[]>(() =>
    loadJSON(STORAGE_KEYS.orders, DEFAULT_ORDERS)
  );
  const [cart, setCart] = useState<CartItem[]>(() => loadJSON(STORAGE_KEYS.cart, []));
  const [cartOpen, setCartOpen] = useState(false);
  const [isAdminAuth, setIsAdminAuth] = useState<boolean>(() =>
    sessionStorage.getItem(STORAGE_KEYS.auth) === 'true'
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.site, JSON.stringify(siteContent));
    } catch { /* ignore quota errors */ }
  }, [siteContent]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch { /* ignore quota errors */ }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.clients, JSON.stringify(clients));
    } catch { /* ignore quota errors */ }
  }, [clients]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch { /* ignore quota errors */ }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch { /* ignore quota errors */ }
  }, [cart]);

  const showToast = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    const id = generateId('T');
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const loginAdmin = async (passcode: string): Promise<boolean> => {
    if (!passcode.trim()) {
      showToast('Please enter the passcode', 'error');
      return false;
    }
    const candidateHash = await hashPasscode(passcode);
    if (candidateHash === siteContent.adminPasscodeHash) {
      setIsAdminAuth(true);
      sessionStorage.setItem(STORAGE_KEYS.auth, 'true');
      showToast('Signed in to Admin Portal');
      return true;
    }
    showToast('Incorrect passcode', 'error');
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminAuth(false);
    sessionStorage.removeItem(STORAGE_KEYS.auth);
    showToast('Signed out from Admin Portal', 'info');
  };

  const updateSiteContent = (content: SiteContent) => {
    setSiteContent(content);
    showToast('Website content saved!');
  };

  const resetSiteContent = () => {
    setSiteContent(DEFAULT_SITE_CONTENT);
    showToast('Website content reset to defaults', 'info');
  };

  const addProduct = (product: Omit<SupplementProduct, 'id'>) => {
    const newProd: SupplementProduct = {
      ...product,
      id: generateId('PRD').toLowerCase(),
    };
    setProducts((prev) => [newProd, ...prev]);
    showToast(`Added "${newProd.name}" to store`);
  };

  const updateProduct = (product: SupplementProduct) => {
    setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
    showToast(`Updated "${product.name}"`);
  };

  const deleteProduct = (id: string) => {
    const target = products.find((p) => p.id === id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((item) => item.productId !== id));
    showToast(`Removed "${target?.name ?? 'Product'}"`, 'info');
  };

  const resetProducts = () => {
    setProducts(DEFAULT_PRODUCTS);
    showToast('Products reset to defaults', 'info');
  };

  const addToCart = (productId: string, flavor: string, quantity = 1) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    if (!prod.inStock || prod.stock <= 0) {
      showToast('Sorry, this item is currently out of stock.', 'error');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId && i.flavor === flavor);
      if (existing) {
        const nextQty = Math.min(prod.stock, existing.quantity + quantity);
        return prev.map((i) =>
          i.productId === productId && i.flavor === flavor ? { ...i, quantity: nextQty } : i
        );
      }
      return [...prev, { productId, flavor, quantity: Math.min(prod.stock, quantity) }];
    });
    showToast(`Added ${prod.name} to cart`);
    setCartOpen(true);
  };

  const updateCartQty = (productId: string, flavor: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, flavor);
      return;
    }
    const prod = products.find((p) => p.id === productId);
    const maxQty = prod ? prod.stock : 99;
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.flavor === flavor
          ? { ...i, quantity: Math.min(maxQty, quantity) }
          : i
      )
    );
  };

  const removeFromCart = (productId: string, flavor: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.flavor === flavor)));
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const addClient = (
    data: Omit<GymClient, 'id' | 'createdAt' | 'status'> & { status?: GymClient['status'] }
  ): GymClient => {
    const newClient: GymClient = {
      ...data,
      id: generateId('CL'),
      status: computeClientStatus(data.expiryDate, data.status),
      createdAt: new Date().toISOString().split('T')[0],
    };
    setClients((prev) => [newClient, ...prev]);
    return newClient;
  };

  const updateClient = (client: GymClient) => {
    const computed = {
      ...client,
      status: computeClientStatus(client.expiryDate, client.status === 'Pending' ? 'Pending' : undefined),
    };
    setClients((prev) => prev.map((c) => (c.id === client.id ? computed : c)));
    showToast(`Updated client "${client.name}"`);
  };

  const deleteClient = (id: string) => {
    setClients((prev) => prev.filter((c) => c.id !== id));
    showToast('Client record removed', 'info');
  };

  const createOrder = (data: Omit<StoreOrder, 'id' | 'createdAt'>): StoreOrder => {
    const order: StoreOrder = {
      ...data,
      id: generateId('ORD'),
      createdAt: new Date().toISOString(),
    };
    setOrders((prev) => [order, ...prev]);

    // Decrement product stock automatically
    setProducts((prev) =>
      prev.map((p) => {
        const bought = order.items.filter((i) => i.productId === p.id);
        if (bought.length === 0) return p;
        const qtySum = bought.reduce((acc, i) => acc + i.quantity, 0);
        const newStock = Math.max(0, p.stock - qtySum);
        return { ...p, stock: newStock, inStock: newStock > 0 ? p.inStock : false };
      })
    );
    return order;
  };

  const updateOrderStatus = (id: string, status: OrderStatus) => {
    const existing = orders.find((o) => o.id === id);
    if (!existing || existing.status === status) return;

    // Restore stock when cancelling an active order; re-deduct when re-opening a cancelled order
    const wasCancelled = existing.status === 'Cancelled';
    const isCancelled = status === 'Cancelled';
    if (wasCancelled !== isCancelled) {
      setProducts((prev) =>
        prev.map((p) => {
          const matched = existing.items.filter((i) => i.productId === p.id);
          if (matched.length === 0) return p;
          const qtySum = matched.reduce((acc, i) => acc + i.quantity, 0);
          const nextStock = isCancelled ? p.stock + qtySum : Math.max(0, p.stock - qtySum);
          return { ...p, stock: nextStock, inStock: nextStock > 0 };
        })
      );
    }

    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    showToast(`Order ${id} marked as ${status}`);
  };

  const deleteOrder = (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
    showToast('Order deleted', 'info');
  };

  const importFullBackup: AppContextValue['importFullBackup'] = (data) => {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      showToast('Invalid backup file format.', 'error');
      return;
    }
    let importedAny = false;
    if (
      data.siteContent &&
      typeof data.siteContent === 'object' &&
      !Array.isArray(data.siteContent) &&
      typeof data.siteContent.gymName === 'string' &&
      Array.isArray(data.siteContent.services) &&
      Array.isArray(data.siteContent.plans)
    ) {
      const applySiteImport = async () => {
        let nextHash =
          typeof data.siteContent?.adminPasscodeHash === 'string' &&
          /^[a-f0-9]{64}$/i.test(data.siteContent.adminPasscodeHash)
            ? data.siteContent.adminPasscodeHash
            : siteContent.adminPasscodeHash;
        if (typeof data.siteContent?.adminPasscode === 'string' && data.siteContent.adminPasscode.trim().length >= 6) {
          nextHash = await hashPasscode(data.siteContent.adminPasscode);
        }
        const merged: SiteContent = {
          ...DEFAULT_SITE_CONTENT,
          ...data.siteContent!,
          adminPasscodeHash: nextHash,
        };
        delete merged.adminPasscode;
        if (merged.googleMapEmbedUrl?.includes('www.google.com/maps?q=')) {
          merged.googleMapEmbedUrl = DEFAULT_SITE_CONTENT.googleMapEmbedUrl;
        }
        setSiteContent(merged);
      };
      void applySiteImport();
      importedAny = true;
    }
    if (Array.isArray(data.products) && data.products.every((p) => p && typeof p.id === 'string' && typeof p.name === 'string')) {
      setProducts(data.products);
      importedAny = true;
    }
    if (Array.isArray(data.clients) && data.clients.every((c) => c && typeof c.id === 'string' && typeof c.name === 'string')) {
      setClients(data.clients.map((c) => ({ ...c, status: computeClientStatus(c.expiryDate, c.status) })));
      importedAny = true;
    }
    if (Array.isArray(data.orders) && data.orders.every((o) => o && typeof o.id === 'string' && Array.isArray(o.items))) {
      setOrders(data.orders);
      importedAny = true;
    }
    if (importedAny) {
      showToast('Backup imported successfully!');
    } else {
      showToast('No valid data sections found in backup file.', 'error');
    }
  };

  const resetAllDemoData = () => {
    setSiteContent(DEFAULT_SITE_CONTENT);
    setProducts(DEFAULT_PRODUCTS);
    setClients(DEFAULT_CLIENTS);
    setOrders(DEFAULT_ORDERS);
    setCart([]);
    showToast('All data reset to initial defaults', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        siteContent,
        products,
        clients,
        orders,
        cart,
        cartOpen,
        setCartOpen,
        isAdminAuth,
        loginAdmin,
        logoutAdmin,
        toasts,
        showToast,
        updateSiteContent,
        resetSiteContent,
        addProduct,
        updateProduct,
        deleteProduct,
        resetProducts,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        addClient,
        updateClient,
        deleteClient,
        createOrder,
        updateOrderStatus,
        deleteOrder,
        importFullBackup,
        resetAllDemoData,
      }}
    >
      {children}
      {/* Global Toast notifications */}
      <div className="fixed bottom-24 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium shadow-2xl border backdrop-blur-md transition-all animate-fade-in ${
              t.type === 'error'
                ? 'bg-red-950/90 border-red-600/60 text-red-100'
                : t.type === 'info'
                ? 'bg-zinc-900/95 border-zinc-700 text-zinc-100'
                : 'bg-emerald-950/90 border-emerald-500/50 text-emerald-100'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
