import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Tag,
  Truck,
  Store,
  CheckCircle2,
  MessageCircle,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildWhatsAppUrl,
  formatINR,
  isValidPhone,
  safeImageSrc,
  submitNetlifyForm,
} from '../utils/helpers';
import type { OrderItem, StoreOrder } from '../types';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    products,
    siteContent,
    updateCartQty,
    removeFromCart,
    clearCart,
    createOrder,
    showToast,
  } = useApp();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [deliveryMethod, setDeliveryMethod] = useState<StoreOrder['deliveryMethod']>('Gym Pickup (Free)');
  const [paymentMethod, setPaymentMethod] = useState<StoreOrder['paymentMethod']>('UPI on WhatsApp');
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');

  // Checkout form fields
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<StoreOrder | null>(null);

  if (!cartOpen) return null;

  const cartDetails = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(Boolean) as { productId: string; flavor: string; quantity: number; product: (typeof products)[number] }[];

  const subtotal = cartDetails.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const discount =
    appliedCoupon && appliedCoupon.toUpperCase() === siteContent.couponCode.toUpperCase()
      ? Math.round((subtotal * siteContent.couponDiscountPercent) / 100)
      : 0;
  const deliveryFee =
    subtotal > 0 && deliveryMethod === 'Balasore Local Delivery' ? siteContent.localDeliveryFee : 0;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  const handleApplyCoupon = () => {
    if (!couponInput.trim()) return;
    if (couponInput.trim().toUpperCase() === siteContent.couponCode.toUpperCase()) {
      setAppliedCoupon(siteContent.couponCode.toUpperCase());
      showToast(`Coupon ${siteContent.couponCode} applied (${siteContent.couponDiscountPercent}% OFF)!`);
    } else {
      showToast(`Invalid coupon code. Try ${siteContent.couponCode}`, 'error');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartDetails.length === 0) {
      setStep('cart');
      showToast('Your cart is empty.', 'error');
      return;
    }
    if (!customerName.trim() || !phone.trim()) {
      showToast('Please enter your name and phone number.', 'error');
      return;
    }
    if (!isValidPhone(phone)) {
      showToast('Please enter a valid 10-digit WhatsApp/mobile number.', 'error');
      return;
    }
    const unavailable = cartDetails.find((i) => !i.product.inStock || i.quantity > i.product.stock);
    if (unavailable) {
      showToast(`"${unavailable.product.name}" only has ${unavailable.product.stock} in stock.`, 'error');
      setStep('cart');
      return;
    }
    setSubmitting(true);

    const items: OrderItem[] = cartDetails.map((i) => ({
      productId: i.product.id,
      productName: i.product.name,
      flavor: i.flavor,
      price: i.product.price,
      quantity: i.quantity,
      category: i.product.category,
    }));

    const finalAddress =
      deliveryMethod === 'Gym Pickup (Free)'
        ? `Pickup at ${siteContent.address}`
        : address.trim() || 'Balasore Local Delivery';

    const order = createOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: finalAddress,
      deliveryMethod,
      paymentMethod,
      items,
      subtotal,
      discount,
      deliveryFee,
      total,
      couponUsed: appliedCoupon ?? undefined,
      status: 'Pending',
      channel: 'Online Store',
      notes: notes.trim(),
    });

    // Trigger Netlify Forms submission for email alert (graceful no-op on localhost)
    await submitNetlifyForm('supplement-order', {
      orderId: order.id,
      customerName: order.customerName,
      phone: order.phone,
      email: order.email,
      deliveryMethod: order.deliveryMethod,
      paymentMethod: order.paymentMethod,
      total: formatINR(order.total),
      items: items.map((x) => `${x.productName} (${x.flavor}) x${x.quantity} - ${formatINR(x.price * x.quantity)}`).join(' | '),
      address: order.address,
    });

    setPlacedOrder(order);
    clearCart();
    setAppliedCoupon(null);
    setCouponInput('');
    setSubmitting(false);
    setStep('success');
    showToast(`Order ${order.id} placed successfully!`);
  };

  const closeAndReset = () => {
    setCartOpen(false);
    if (step === 'success') {
      setStep('cart');
      setPlacedOrder(null);
    }
  };

  const buildOrderWhatsAppLink = (order: StoreOrder) => {
    const lines = [
      `Hi ${siteContent.contactPerson}! I placed a supplement order on 7 Days Fitness Website:`,
      ``,
      `*Order ID:* ${order.id}`,
      `*Name:* ${order.customerName}`,
      `*Phone:* ${order.phone}`,
      `*Delivery:* ${order.deliveryMethod}`,
      `*Address:* ${order.address}`,
      `*Payment:* ${order.paymentMethod}`,
      ``,
      `*Items:*`,
      ...order.items.map(
        (i, idx) => `${idx + 1}. ${i.productName} (${i.flavor}) x${i.quantity} = ${formatINR(i.price * i.quantity)}`
      ),
      ``,
      order.discount > 0 ? `*Discount (${order.couponUsed}):* -${formatINR(order.discount)}` : '',
      order.deliveryFee > 0 ? `*Delivery Fee:* ${formatINR(order.deliveryFee)}` : '',
      `*Total Payable: ${formatINR(order.total)}*`,
      order.notes ? `\nNote: ${order.notes}` : '',
    ].filter(Boolean);

    return buildWhatsAppUrl(siteContent.whatsappNumber, lines.join('\n'));
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={closeAndReset}
      />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-md h-full bg-surface border-l border-border flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-crimson" />
            <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
              {step === 'cart' && `Your Cart (${cartDetails.reduce((s, i) => s + i.quantity, 0)})`}
              {step === 'checkout' && 'Checkout Details'}
              {step === 'success' && 'Order Confirmed!'}
            </h3>
          </div>
          <button
            onClick={closeAndReset}
            className="p-2 rounded-xl bg-card border border-border text-zinc-400 hover:text-white"
            aria-label="Close Cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {step === 'cart' && (
            <>
              {cartDetails.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-2xl bg-card border border-border flex items-center justify-center mb-4">
                    <ShoppingBag className="w-8 h-8 text-zinc-600" />
                  </div>
                  <p className="text-lg font-bold text-white mb-1">Your cart is empty</p>
                  <p className="text-sm text-zinc-400 max-w-xs mb-6">
                    Explore our 100% genuine Whey Protein, Creatine, Mass Gainers, Pre-Workouts & Accessories.
                  </p>
                  <button
                    onClick={closeAndReset}
                    className="bg-crimson hover:bg-crimson-dark text-white font-bold px-5 py-2.5 rounded-xl text-sm"
                  >
                    Browse Supplements
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cartDetails.map((item) => (
                    <div
                      key={`${item.productId}-${item.flavor}`}
                      className="flex gap-3.5 p-3 rounded-2xl bg-card border border-border"
                    >
                      <img
                        src={safeImageSrc(item.product.image)}
                        alt={item.product.name}
                        className="w-20 h-20 rounded-xl object-cover bg-obsidian shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-semibold text-sm text-white leading-snug line-clamp-2">
                            {item.product.name}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.productId, item.flavor)}
                            className="text-zinc-500 hover:text-crimson shrink-0"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          {item.flavor} • {item.product.weight}
                        </p>
                        <div className="flex items-center justify-between mt-3">
                          <span className="font-bold text-white text-sm">
                            {formatINR(item.product.price * item.quantity)}
                          </span>
                          <div className="flex items-center gap-2 bg-obsidian border border-border rounded-lg p-1">
                            <button
                              onClick={() => updateCartQty(item.productId, item.flavor, item.quantity - 1)}
                              className="w-6 h-6 flex items-center justify-center text-zinc-300 hover:text-white"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-5 text-center text-xs font-bold text-white">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartQty(item.productId, item.flavor, item.quantity + 1)}
                              className="w-6 h-6 flex items-center justify-center text-zinc-300 hover:text-white"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Coupon Box */}
                  <div className="pt-2">
                    <label className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5 mb-2">
                      <Tag className="w-3.5 h-3.5 text-gold" /> Have a coupon? Use code{' '}
                      <span className="text-gold">{siteContent.couponCode}</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder={`Enter ${siteContent.couponCode}`}
                        className="flex-1 bg-card border border-border rounded-xl px-3.5 py-2 text-sm text-white uppercase focus:outline-none focus:border-gold"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-4 py-2 rounded-xl bg-gold text-obsidian font-bold text-xs hover:bg-gold-dark transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                    {appliedCoupon && (
                      <p className="text-xs text-emerald-400 mt-1.5 font-medium">
                        ✓ {appliedCoupon} applied — saving {formatINR(discount)}!
                      </p>
                    )}
                  </div>

                  {/* Delivery Option */}
                  <div className="pt-2 space-y-2">
                    <p className="text-xs font-semibold text-zinc-400">Delivery Method</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod('Gym Pickup (Free)')}
                        className={`p-3 rounded-xl border text-left transition-colors ${
                          deliveryMethod === 'Gym Pickup (Free)'
                            ? 'bg-crimson/15 border-crimson text-white'
                            : 'bg-card border-border text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Store className="w-4 h-4 mb-1 text-crimson" />
                        <div className="text-xs font-bold">Gym Pickup</div>
                        <div className="text-[11px] opacity-80">FREE at ITI Square</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod('Balasore Local Delivery')}
                        className={`p-3 rounded-xl border text-left transition-colors ${
                          deliveryMethod === 'Balasore Local Delivery'
                            ? 'bg-crimson/15 border-crimson text-white'
                            : 'bg-card border-border text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Truck className="w-4 h-4 mb-1 text-gold" />
                        <div className="text-xs font-bold">Local Delivery</div>
                        <div className="text-[11px] opacity-80">
                          {formatINR(siteContent.localDeliveryFee)} (Balasore)
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="text-xs text-zinc-400 hover:text-white font-semibold"
              >
                ← Back to Cart
              </button>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Full Name *</label>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Rahul Mohanty"
                  className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-crimson"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">WhatsApp / Phone *</label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9861XXXXXX"
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-crimson"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Email (Optional)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@email.com"
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-crimson"
                  />
                </div>
              </div>

              {deliveryMethod === 'Balasore Local Delivery' && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Delivery Address (Balasore) *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House/Flat No, Landmark, Area in Balasore"
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-crimson"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Payment Method</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['UPI on WhatsApp', 'Cash on Pickup/Delivery'] as const).map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setPaymentMethod(m)}
                      className={`p-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                        paymentMethod === m
                          ? 'bg-crimson/15 border-crimson text-white'
                          : 'bg-card border-border text-zinc-400'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Order Notes (Optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred pickup time or delivery instructions"
                  className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-crimson"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-obsidian border border-border text-xs text-zinc-400">
                Your order is saved immediately to our store dashboard. On the next screen, tap{' '}
                <span className="text-[#25D366] font-semibold">Confirm on WhatsApp</span> to finalize fast pickup or
                local Balasore delivery with {siteContent.contactPerson}.
              </div>
            </form>
          )}

          {step === 'success' && placedOrder && (
            <div className="text-center py-6 space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-emerald-400 font-bold">Order Received</p>
                <h4 className="font-display text-3xl font-extrabold text-white mt-1">{placedOrder.id}</h4>
                <p className="text-sm text-zinc-400 mt-1">
                  Thank you, <span className="text-white font-semibold">{placedOrder.customerName}</span>! Total:{' '}
                  <span className="text-gold font-bold">{formatINR(placedOrder.total)}</span>
                </p>
              </div>

              <div className="text-left p-4 rounded-2xl bg-card border border-border space-y-2 text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>Delivery</span>
                  <span className="text-white font-medium">{placedOrder.deliveryMethod}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Payment</span>
                  <span className="text-white font-medium">{placedOrder.paymentMethod}</span>
                </div>
                <div className="pt-2 border-t border-border space-y-1">
                  {placedOrder.items.map((item, i) => (
                    <div key={i} className="flex justify-between text-zinc-300">
                      <span>
                        {item.productName} ({item.flavor}) ×{item.quantity}
                      </span>
                      <span className="font-semibold">{formatINR(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <a
                href={buildOrderWhatsAppLink(placedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold py-3.5 rounded-xl shadow-lg transition-transform hover:scale-[1.01]"
              >
                <MessageCircle className="w-5 h-5" />
                Confirm & Pay on WhatsApp
              </a>

              <button
                onClick={closeAndReset}
                className="text-sm text-zinc-400 hover:text-white font-semibold"
              >
                Continue Shopping
              </button>
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {step !== 'success' && cartDetails.length > 0 && (
          <div className="p-5 border-t border-border bg-obsidian/90 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span className="text-zinc-200">{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Coupon ({appliedCoupon})</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-400">
                <span>Delivery</span>
                <span className="text-zinc-200">{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-white pt-2 border-t border-border">
                <span>Total</span>
                <span className="text-gold">{formatINR(total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                onClick={() => setStep('checkout')}
                className="w-full flex items-center justify-center gap-2 bg-crimson hover:bg-crimson-dark text-white font-bold py-3.5 rounded-xl shadow-[0_6px_25px_rgba(225,29,42,0.35)] transition-all"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 bg-crimson hover:bg-crimson-dark disabled:opacity-60 text-white font-bold py-3.5 rounded-xl shadow-[0_6px_25px_rgba(225,29,42,0.35)] transition-all"
              >
                {submitting ? 'Placing Order...' : `Place Order • ${formatINR(total)}`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
