import React from 'react';
import { Link } from 'react-router-dom';
import { Users, ShoppingBag, Settings2, ArrowRight, TrendingUp, AlertCircle, PackageCheck } from 'lucide-react';
import { AdminLayout } from '../components/AdminLayout';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/helpers';

export const AdminHubPage: React.FC = () => {
  const { clients, orders, products } = useApp();

  const activeClients = clients.filter((c) => c.status === 'Active' || c.status === 'Expiring Soon').length;
  const expiringClients = clients.filter((c) => c.status === 'Expiring Soon').length;
  const pendingLeads = clients.filter((c) => c.status === 'Pending').length;
  const membershipRevenue = clients.reduce((sum, c) => sum + c.feePaid, 0);

  const validOrders = orders.filter((o) => o.status !== 'Cancelled');
  const storeRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const lowStockCount = products.filter((p) => p.stock <= 5).length;

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white">
            7 Days Fitness <span className="text-crimson">Command Center</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Open either dedicated admin panel below to track gym members, manage supplement inventory & sales, or edit website content.
          </p>
        </div>

        {/* Quick Global Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-card border border-border">
            <div className="text-xs text-zinc-400 font-medium">Total Combined Revenue</div>
            <div className="font-display text-3xl sm:text-4xl font-extrabold text-gold mt-1">
              {formatINR(membershipRevenue + storeRevenue)}
            </div>
            <div className="text-[11px] text-emerald-400 mt-1 inline-flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> Memberships + Store Sales
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-card border border-border">
            <div className="text-xs text-zinc-400 font-medium">Active Gym Members</div>
            <div className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1">
              {activeClients}
            </div>
            <div className="text-[11px] text-amber-400 mt-1">
              {expiringClients} expiring soon • {pendingLeads} new leads
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-card border border-border">
            <div className="text-xs text-zinc-400 font-medium">Supplement Orders</div>
            <div className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1">
              {validOrders.length}
            </div>
            <div className="text-[11px] text-crimson-light mt-1">{pendingOrders} pending orders</div>
          </div>
          <div className="p-5 rounded-2xl bg-card border border-border">
            <div className="text-xs text-zinc-400 font-medium">Low Stock Alerts</div>
            <div className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1">
              {lowStockCount}
            </div>
            <div className="text-[11px] text-zinc-400 mt-1 inline-flex items-center gap-1">
              {lowStockCount > 0 ? (
                <><AlertCircle className="w-3 h-3 text-amber-400" /> Restock recommended</>
              ) : (
                <><PackageCheck className="w-3 h-3 text-emerald-400" /> Inventory healthy</>
              )}
            </div>
          </div>
        </div>

        {/* Dedicated Panel Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/admin/clients"
            className="group p-7 rounded-3xl bg-gradient-to-br from-crimson/20 via-card to-obsidian border border-crimson/40 hover:border-crimson transition-all flex flex-col"
          >
            <div className="w-14 h-14 rounded-2xl bg-crimson/20 border border-crimson/40 flex items-center justify-center text-crimson mb-5">
              <Users className="w-7 h-7" />
            </div>
            <h2 className="font-display text-3xl font-extrabold uppercase text-white">
              Clients Admin Panel
            </h2>
            <p className="text-sm text-zinc-300 mt-2 flex-1">
              Track all gym members, active & expiring plans, online bookings, fee dues, personal training assignments & one-click WhatsApp renewal reminders.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-crimson group-hover:translate-x-1 transition-transform">
              Open Clients Panel <ArrowRight className="w-4 h-4" />
            </div>
          </Link>

          <Link
            to="/admin/store"
            className="group p-7 rounded-3xl bg-gradient-to-br from-gold/20 via-card to-obsidian border border-gold/40 hover:border-gold transition-all flex flex-col"
          >
            <div className="w-14 h-14 rounded-2xl bg-gold/20 border border-gold/40 flex items-center justify-center text-gold mb-5">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h2 className="font-display text-3xl font-extrabold uppercase text-white">
              Store & Sales Admin
            </h2>
            <p className="text-sm text-zinc-300 mt-2 flex-1">
              Track supplement sales & revenue charts, manage order statuses, record walk-in POS sales, and add, edit, or remove supplement products with live stock updates.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-gold group-hover:translate-x-1 transition-transform">
              Open Store & Sales Panel <ArrowRight className="w-4 h-4" />
            </div>
          </Link>

          <Link
            to="/admin/editor"
            className="group p-7 rounded-3xl bg-card border border-border hover:border-zinc-500 transition-all flex flex-col"
          >
            <div className="w-14 h-14 rounded-2xl bg-zinc-800 border border-border flex items-center justify-center text-white mb-5">
              <Settings2 className="w-7 h-7" />
            </div>
            <h2 className="font-display text-3xl font-extrabold uppercase text-white">
              Website Content Editor
            </h2>
            <p className="text-sm text-zinc-300 mt-2 flex-1">
              Edit hero headline, New Year offer banner, phone, WhatsApp, email, address, Instagram, Google Map URL, coupon code, services, plans & admin passcode anytime.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-zinc-200 group-hover:translate-x-1 transition-transform">
              Edit Website <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
};
