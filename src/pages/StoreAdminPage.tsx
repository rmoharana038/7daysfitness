import React, { useMemo, useRef, useState } from 'react';
import {
  Plus,
  Search,
  Download,
  Edit3,
  Trash2,
  Package,
  TrendingUp,
  ShoppingBag,
  AlertTriangle,
  MessageCircle,
  X,
  Upload,
  Receipt,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { AdminLayout } from '../components/AdminLayout';
import { useApp } from '../context/AppContext';
import { PRODUCT_CATEGORIES } from '../data/defaultProducts';
import type { OrderStatus, ProductCategory, StoreOrder, SupplementProduct } from '../types';
import {
  buildWhatsAppUrl,
  compressImageToDataUrl,
  downloadCSV,
  formatDateShort,
  formatINR,
  getDiscountPercent,
  safeImageSrc,
  todayISO,
} from '../utils/helpers';

const CHART_COLORS = ['#F5B800', '#E11D2A', '#10B981', '#3B82F6', '#A855F7', '#F97316', '#EC4899'];

const ORDER_BADGE: Record<OrderStatus, string> = {
  Pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Confirmed: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Packed: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  Delivered: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  Cancelled: 'bg-red-500/15 text-red-400 border-red-500/30',
};

const PRESET_IMAGES = [
  { label: 'Whey Tub', path: '/assets/prod-whey.jpg' },
  { label: 'Mass Gainer', path: '/assets/prod-gainer.jpg' },
  { label: 'Pre-Workout', path: '/assets/prod-preworkout.jpg' },
  { label: 'Creatine', path: '/assets/prod-creatine.jpg' },
  { label: 'BCAA / Amino', path: '/assets/prod-bcaa.jpg' },
  { label: 'Shaker / Gear', path: '/assets/prod-shaker.jpg' },
];

export const StoreAdminPage: React.FC = () => {
  const {
    products,
    orders,
    siteContent,
    addProduct,
    updateProduct,
    deleteProduct,
    createOrder,
    updateOrderStatus,
    deleteOrder,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'sales' | 'products'>('sales');
  const [searchOrder, setSearchOrder] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('All');
  const [searchProduct, setSearchProduct] = useState('');
  const [catFilter, setCatFilter] = useState<string>('All');

  // Product modal
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editingProd, setEditingProd] = useState<SupplementProduct | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [pName, setPName] = useState('');
  const [pBrand, setPBrand] = useState('');
  const [pCategory, setPCategory] = useState<ProductCategory>('Whey Protein');
  const [pPrice, setPPrice] = useState('');
  const [pMrp, setPMrp] = useState('');
  const [pWeight, setPWeight] = useState('');
  const [pFlavors, setPFlavors] = useState('');
  const [pStock, setPStock] = useState('10');
  const [pImage, setPImage] = useState('/assets/prod-whey.jpg');
  const [pDesc, setPDesc] = useState('');
  const [pHighlights, setPHighlights] = useState('');
  const [pFeatured, setPFeatured] = useState(false);
  const [pInStock, setPInStock] = useState(true);

  // Manual Walk-in Sale (POS) Modal
  const [saleModalOpen, setSaleModalOpen] = useState(false);
  const [sCustomer, setSCustomer] = useState('');
  const [sPhone, setSPhone] = useState('');
  const [sProductId, setSProductId] = useState('');
  const [sQty, setSQty] = useState('1');
  const [sPayment, setSPayment] = useState<StoreOrder['paymentMethod']>('Cash on Pickup/Delivery');

  // Sales KPIs
  const validOrders = orders.filter((o) => o.status !== 'Cancelled');
  const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
  const avgOrderVal = validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const lowStockProducts = products.filter((p) => p.stock <= 5);

  const categorySalesData = useMemo(() => {
    const map: Record<string, number> = {};
    validOrders.forEach((o) => {
      o.items.forEach((it) => {
        map[it.category] = (map[it.category] || 0) + it.price * it.quantity;
      });
    });
    return Object.entries(map).map(([name, revenue]) => ({ name, revenue }));
  }, [validOrders]);

  const channelData = useMemo(() => {
    const map: Record<string, number> = {};
    validOrders.forEach((o) => {
      map[o.channel] = (map[o.channel] || 0) + o.total;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [validOrders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderStatusFilter !== 'All' && o.status !== orderStatusFilter) return false;
      if (searchOrder.trim()) {
        const q = searchOrder.toLowerCase();
        return (
          o.id.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.phone.includes(q) ||
          o.items.some((i) => i.productName.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [orders, orderStatusFilter, searchOrder]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (catFilter !== 'All' && p.category !== catFilter) return false;
      if (searchProduct.trim()) {
        const q = searchProduct.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, catFilter, searchProduct]);

  const openAddProduct = () => {
    setEditingProd(null);
    setPName('');
    setPBrand('7DF Nutrition Select');
    setPCategory('Whey Protein');
    setPPrice('2999');
    setPMrp('3999');
    setPWeight('1 kg');
    setPFlavors('Chocolate, Vanilla');
    setPStock('10');
    setPImage('/assets/prod-whey.jpg');
    setPDesc('');
    setPHighlights('100% Authentic & Sealed, Lab Tested Purity');
    setPFeatured(false);
    setPInStock(true);
    setProdModalOpen(true);
  };

  const openEditProduct = (p: SupplementProduct) => {
    setEditingProd(p);
    setPName(p.name);
    setPBrand(p.brand);
    setPCategory(p.category);
    setPPrice(String(p.price));
    setPMrp(String(p.mrp));
    setPWeight(p.weight);
    setPFlavors(p.flavors.join(', '));
    setPStock(String(p.stock));
    setPImage(p.image);
    setPDesc(p.description);
    setPHighlights(p.highlights.join(', '));
    setPFeatured(p.featured);
    setPInStock(p.inStock);
    setProdModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 700);
      setPImage(dataUrl);
      showToast('Image uploaded & optimized!');
    } catch {
      showToast('Could not read image file', 'error');
    }
    e.target.value = '';
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const sanitizedImage = safeImageSrc(pImage.trim(), '/assets/prod-whey.jpg');
    const payload: Omit<SupplementProduct, 'id'> = {
      name: pName.trim(),
      brand: pBrand.trim() || '7DF Select',
      category: pCategory,
      price: Math.max(1, Number(pPrice) || 0),
      mrp: Math.max(Number(pPrice) || 0, Number(pMrp) || Number(pPrice) || 0),
      weight: pWeight.trim() || 'Standard',
      flavors: pFlavors
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      stock: Math.max(0, Math.floor(Number(pStock) || 0)),
      image: sanitizedImage,
      description: pDesc.trim() || '100% genuine sealed supplement available at 7 Days Fitness Unisex Gym.',
      highlights: pHighlights
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      featured: pFeatured,
      rating: editingProd?.rating ?? 4.8,
      reviewsCount: editingProd?.reviewsCount ?? 1,
      inStock: pInStock && (Number(pStock) || 0) > 0,
    };

    if (editingProd) {
      updateProduct({ ...payload, id: editingProd.id });
    } else {
      addProduct(payload);
    }
    setProdModalOpen(false);
  };

  const handleRecordWalkInSale = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === (sProductId || products[0]?.id));
    if (!prod) return;
    const qty = Math.max(1, Math.floor(Number(sQty) || 1));
    if (prod.stock <= 0) {
      showToast(`"${prod.name}" is out of stock.`, 'error');
      return;
    }
    if (qty > prod.stock) {
      showToast(`Only ${prod.stock} unit(s) available for "${prod.name}".`, 'error');
      return;
    }
    const total = prod.price * qty;

    createOrder({
      customerName: sCustomer.trim() || 'Walk-in Member',
      phone: sPhone.trim() || 'Counter Sale',
      email: '',
      address: `Pickup at ${siteContent.address}`,
      deliveryMethod: 'Gym Pickup (Free)',
      paymentMethod: sPayment,
      items: [
        {
          productId: prod.id,
          productName: prod.name,
          flavor: prod.flavors[0] || 'Standard',
          price: prod.price,
          quantity: qty,
          category: prod.category,
        },
      ],
      subtotal: total,
      discount: 0,
      deliveryFee: 0,
      total,
      status: 'Delivered',
      channel: 'Walk-in Counter',
    });

    showToast(`Recorded walk-in sale: ${formatINR(total)}`);
    setSaleModalOpen(false);
    setSCustomer('');
    setSPhone('');
    setSQty('1');
  };

  const exportSalesCSV = () => {
    downloadCSV(
      `7df-supplement-sales-${todayISO()}.csv`,
      ['Order ID', 'Date', 'Customer', 'Phone', 'Channel', 'Items', 'Subtotal', 'Discount', 'Delivery', 'Total', 'Payment', 'Status'],
      filteredOrders.map((o) => [
        o.id,
        formatDateShort(o.createdAt),
        o.customerName,
        o.phone,
        o.channel,
        o.items.map((i) => `${i.productName} x${i.quantity}`).join('; '),
        o.subtotal,
        o.discount,
        o.deliveryFee,
        o.total,
        o.paymentMethod,
        o.status,
      ])
    );
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gold">Dedicated Admin Panel #2</p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white">
              Store Sales & <span className="text-gold">Products Manager</span>
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setSProductId(products[0]?.id || '');
                setSaleModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card border border-gold/40 hover:border-gold text-gold text-xs font-bold"
            >
              <Receipt className="w-4 h-4" /> Record Walk-in Sale
            </button>
            <button
              onClick={openAddProduct}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-xs font-bold shadow-lg"
            >
              <Plus className="w-4 h-4" /> Add Supplement
            </button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-card border border-border">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              Total Sales Revenue <TrendingUp className="w-4 h-4 text-gold" />
            </div>
            <div className="font-display text-4xl font-extrabold text-gold mt-1">
              {formatINR(totalRevenue)}
            </div>
            <div className="text-[11px] text-zinc-400">Avg order: {formatINR(avgOrderVal)}</div>
          </div>
          <div className="p-4 rounded-2xl bg-card border border-border">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              Orders Tracked <ShoppingBag className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="font-display text-4xl font-extrabold text-white mt-1">{orders.length}</div>
            <div className="text-[11px] text-amber-300">{pendingOrders} pending action</div>
          </div>
          <div className="p-4 rounded-2xl bg-card border border-border">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              Active Products <Package className="w-4 h-4 text-sky-400" />
            </div>
            <div className="font-display text-4xl font-extrabold text-white mt-1">{products.length}</div>
            <div className="text-[11px] text-emerald-400">
              {products.filter((p) => p.inStock && p.stock > 0).length} in stock
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-card border border-border">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              Low Stock Alerts <AlertTriangle className="w-4 h-4 text-red-400" />
            </div>
            <div className="font-display text-4xl font-extrabold text-red-400 mt-1">
              {lowStockProducts.length}
            </div>
            <div className="text-[11px] text-zinc-400 truncate">
              {lowStockProducts[0] ? lowStockProducts[0].name : 'All stocked well'}
            </div>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <button
            onClick={() => setActiveTab('sales')}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'sales'
                ? 'bg-gold text-obsidian shadow-md'
                : 'bg-card text-zinc-400 border border-border hover:text-white'
            }`}
          >
            Sales & Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'products'
                ? 'bg-crimson text-white shadow-md'
                : 'bg-card text-zinc-400 border border-border hover:text-white'
            }`}
          >
            Products Inventory ({products.length})
          </button>
        </div>

        {/* TAB 1: SALES & ORDERS */}
        {activeTab === 'sales' && (
          <div className="space-y-6">
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="p-5 rounded-2xl bg-card border border-border">
                <h3 className="font-display text-xl font-bold uppercase text-white mb-4">
                  Revenue by Supplement Category
                </h3>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categorySalesData}>
                      <XAxis dataKey="name" stroke="#a1a1aa" fontSize={11} />
                      <YAxis stroke="#a1a1aa" fontSize={11} />
                      <Tooltip
                        formatter={(v: number) => formatINR(v)}
                        contentStyle={{ backgroundColor: '#111114', border: '1px solid #27272F', borderRadius: 12 }}
                      />
                      <Bar dataKey="revenue" fill="#F5B800" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-card border border-border">
                <h3 className="font-display text-xl font-bold uppercase text-white mb-4">
                  Revenue by Sales Channel
                </h3>
                <div className="h-52 flex items-center">
                  <ResponsiveContainer width="55%" height="100%">
                    <PieChart>
                      <Pie
                        data={channelData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={42}
                        outerRadius={72}
                        paddingAngle={3}
                      >
                        {channelData.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(v: number) => formatINR(v)}
                        contentStyle={{ backgroundColor: '#111114', border: '1px solid #27272F', borderRadius: 12 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="w-[45%] space-y-2 text-xs">
                    {channelData.map((ch, i) => (
                      <div key={ch.name} className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-zinc-300">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                          />
                          {ch.name}
                        </span>
                        <span className="font-bold text-white">{formatINR(ch.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={searchOrder}
                  onChange={(e) => setSearchOrder(e.target.value)}
                  placeholder="Search order ID, customer, phone, or product..."
                  className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-gold"
                />
              </div>
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="bg-card border border-border rounded-xl px-4 py-2.5 text-xs font-semibold text-white"
              >
                <option value="All">All Order Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Packed">Packed</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              <button
                onClick={exportSalesCSV}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-card border border-border hover:border-gold text-xs font-bold text-zinc-200"
              >
                <Download className="w-4 h-4 text-gold" /> Export Sales CSV
              </button>
            </div>

            {/* Orders Table */}
            <div className="rounded-2xl bg-card border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-obsidian/80 border-b border-border text-[11px] uppercase tracking-wider text-zinc-400">
                    <tr>
                      <th className="py-3.5 px-4">Order ID</th>
                      <th className="py-3.5 px-4">Customer</th>
                      <th className="py-3.5 px-4">Items Ordered</th>
                      <th className="py-3.5 px-4">Channel & Pay</th>
                      <th className="py-3.5 px-4">Total</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-zinc-500">
                          No orders found.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-surface/60 transition-colors">
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-bold text-white text-xs">{o.id}</div>
                            <div className="text-[11px] text-zinc-500">{formatDateShort(o.createdAt)}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-white text-xs">{o.customerName}</div>
                            <div className="text-[11px] text-zinc-400">{o.phone}</div>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-zinc-300 max-w-xs">
                            {o.items.map((it, idx) => (
                              <div key={idx} className="truncate">
                                {it.productName} ({it.flavor}) ×<strong>{it.quantity}</strong>
                              </div>
                            ))}
                          </td>
                          <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                            <div className="text-zinc-200">{o.channel}</div>
                            <div className="text-[11px] text-zinc-500">{o.paymentMethod}</div>
                          </td>
                          <td className="py-3.5 px-4 font-bold text-gold whitespace-nowrap">
                            {formatINR(o.total)}
                            {o.discount > 0 && (
                              <div className="text-[10px] text-emerald-400 font-normal">
                                -{formatINR(o.discount)} ({o.couponUsed})
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={o.status}
                              onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
                              className={`text-[11px] font-bold px-2.5 py-1 rounded-full border bg-obsidian focus:outline-none ${ORDER_BADGE[o.status]}`}
                            >
                              {(['Pending', 'Confirmed', 'Packed', 'Delivered', 'Cancelled'] as OrderStatus[]).map((st) => (
                                <option key={st} value={st} className="bg-obsidian text-white">
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {o.phone && o.phone !== 'Counter Sale' && (
                                <a
                                  href={buildWhatsAppUrl(
                                    o.phone,
                                    `Hi ${o.customerName}! Update on your *7 Days Fitness Supplement Order (${o.id})*: Status is now *${o.status}*. Total: ${formatINR(o.total)}. Thank you! 💪`
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Update customer on WhatsApp"
                                  className="p-2 rounded-lg bg-[#25D366]/15 text-[#25D366] hover:bg-[#25D366]/30"
                                >
                                  <MessageCircle className="w-4 h-4" />
                                </a>
                              )}
                              <button
                                onClick={() => {
                                  if (confirm(`Delete order ${o.id}?`)) deleteOrder(o.id);
                                }}
                                className="p-2 rounded-lg bg-obsidian border border-border hover:border-red-500 text-zinc-400 hover:text-red-400"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SUPPLEMENT PRODUCTS CRUD */}
        {activeTab === 'products' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={searchProduct}
                  onChange={(e) => setSearchProduct(e.target.value)}
                  placeholder="Search product name, brand, or category..."
                  className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-crimson"
                />
              </div>
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="bg-card border border-border rounded-xl px-4 py-2.5 text-xs font-semibold text-white"
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Categories' : c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((p) => {
                const disc = getDiscountPercent(p.mrp, p.price);
                return (
                  <div
                    key={p.id}
                    className="p-4 rounded-2xl bg-card border border-border flex gap-4 hover:border-zinc-600 transition-colors"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-24 h-24 rounded-xl object-cover bg-obsidian shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-crimson">
                          {p.category}
                        </span>
                        {p.featured && (
                          <span className="text-[9px] bg-gold text-obsidian font-extrabold px-1.5 py-0.5 rounded uppercase">
                            Featured
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-white text-sm line-clamp-1 mt-0.5">{p.name}</h4>
                      <p className="text-[11px] text-zinc-400">
                        {p.brand} • {p.weight}
                      </p>

                      <div className="flex items-baseline gap-2 mt-1.5">
                        <span className="font-bold text-white">{formatINR(p.price)}</span>
                        {disc > 0 && (
                          <span className="text-[11px] text-zinc-500 line-through">{formatINR(p.mrp)}</span>
                        )}
                      </div>

                      <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-bold ${
                            !p.inStock || p.stock === 0
                              ? 'text-red-400'
                              : p.stock <= 5
                              ? 'text-amber-300'
                              : 'text-emerald-400'
                          }`}
                        >
                          Stock: {p.stock}
                        </span>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => openEditProduct(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-obsidian border border-border hover:border-gold text-xs font-semibold text-zinc-200"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Remove "${p.name}" from store?`)) deleteProduct(p.id);
                            }}
                            className="p-1.5 rounded-lg bg-obsidian border border-border hover:border-red-500 text-zinc-400 hover:text-red-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {prodModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setProdModalOpen(false)} />
          <div className="relative z-10 w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-surface border border-border shadow-2xl">
            <div className="px-6 py-4 bg-card border-b border-border flex items-center justify-between">
              <h3 className="font-display text-2xl font-extrabold uppercase text-white">
                {editingProd ? 'Edit Supplement Product' : 'Add New Supplement'}
              </h3>
              <button
                onClick={() => setProdModalOpen(false)}
                className="p-2 rounded-xl bg-obsidian border border-border text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Product Name *</label>
                  <input
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="e.g. Gold Standard Whey"
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Brand</label>
                  <input
                    value={pBrand}
                    onChange={(e) => setPBrand(e.target.value)}
                    placeholder="e.g. Optimum Nutrition"
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Category</label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value as ProductCategory)}
                    className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-xs text-white"
                  >
                    {PRODUCT_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Sale Price (₹) *</label>
                  <input
                    required
                    type="number"
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">MRP (₹)</label>
                  <input
                    type="number"
                    value={pMrp}
                    onChange={(e) => setPMrp(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Stock Qty *</label>
                  <input
                    required
                    type="number"
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Weight / Size</label>
                  <input
                    value={pWeight}
                    onChange={(e) => setPWeight(e.target.value)}
                    placeholder="e.g. 2 kg (4.4 lbs)"
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Flavors (comma-separated)</label>
                  <input
                    value={pFlavors}
                    onChange={(e) => setPFlavors(e.target.value)}
                    placeholder="Chocolate, Vanilla, Mango"
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              {/* Image picker / upload */}
              <div className="p-4 rounded-2xl bg-obsidian border border-border space-y-3">
                <label className="block text-xs font-semibold text-zinc-300">Product Image</label>
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <img
                    src={pImage || '/assets/prod-whey.jpg'}
                    alt="Preview"
                    className="w-20 h-20 rounded-xl object-cover border border-border shrink-0"
                  />
                  <div className="flex-1 w-full space-y-2">
                    <div className="flex gap-2">
                      <input
                        value={pImage}
                        onChange={(e) => setPImage(e.target.value)}
                        placeholder="Paste image URL or upload file..."
                        className="flex-1 bg-card border border-border rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-card border border-border hover:border-gold text-xs font-bold text-white shrink-0"
                      >
                        <Upload className="w-3.5 h-3.5 text-gold" /> Upload
                      </button>
                      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_IMAGES.map((pr) => (
                        <button
                          key={pr.label}
                          type="button"
                          onClick={() => setPImage(pr.path)}
                          className={`text-[10px] font-semibold px-2.5 py-1 rounded-lg border ${
                            pImage === pr.path
                              ? 'bg-crimson text-white border-crimson'
                              : 'bg-card text-zinc-400 border-border hover:text-white'
                          }`}
                        >
                          {pr.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  className="w-full bg-card border border-border rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Key Highlights (comma-separated)
                </label>
                <input
                  value={pHighlights}
                  onChange={(e) => setPHighlights(e.target.value)}
                  placeholder="24g Protein, Zero Sugar, Lab Tested"
                  className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pFeatured}
                    onChange={(e) => setPFeatured(e.target.checked)}
                    className="accent-gold w-4 h-4"
                  />
                  Mark as Featured / Bestseller
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pInStock}
                    onChange={(e) => setPInStock(e.target.checked)}
                    className="accent-emerald-500 w-4 h-4"
                  />
                  Visible as In Stock
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setProdModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-card border border-border text-sm font-semibold text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-sm font-bold"
                >
                  {editingProd ? 'Save Product Changes' : 'Publish to Store'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Walk-In Sale Modal */}
      {saleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSaleModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md rounded-3xl bg-surface border border-border shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-card border-b border-border flex items-center justify-between">
              <h3 className="font-display text-2xl font-extrabold uppercase text-white">Record Walk-In Sale</h3>
              <button onClick={() => setSaleModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRecordWalkInSale} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Supplement Product</label>
                <select
                  value={sProductId}
                  onChange={(e) => setSProductId(e.target.value)}
                  className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-sm text-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatINR(p.price)} (Stock: {p.stock})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    value={sQty}
                    onChange={(e) => setSQty(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Payment</label>
                  <select
                    value={sPayment}
                    onChange={(e) => setSPayment(e.target.value as StoreOrder['paymentMethod'])}
                    className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-xs text-white"
                  >
                    <option value="Cash on Pickup/Delivery">Cash</option>
                    <option value="UPI on WhatsApp">UPI</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Customer Name</label>
                <input
                  value={sCustomer}
                  onChange={(e) => setSCustomer(e.target.value)}
                  placeholder="Optional (default: Walk-in Member)"
                  className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Phone (Optional)</label>
                <input
                  value={sPhone}
                  onChange={(e) => setSPhone(e.target.value)}
                  placeholder="For WhatsApp receipt"
                  className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-gold hover:bg-gold-dark text-obsidian font-extrabold py-3 rounded-xl text-sm"
              >
                Log Sale & Deduct Stock
              </button>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
