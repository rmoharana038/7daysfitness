import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Download,
  Edit3,
  Trash2,
  MessageCircle,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Wallet,
  X,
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
import type { ClientStatus, GymClient, PaymentStatus } from '../types';
import {
  addMonthsToDate,
  buildWhatsAppUrl,
  downloadCSV,
  formatDateShort,
  formatINR,
  todayISO,
} from '../utils/helpers';

const PIE_COLORS = ['#E11D2A', '#F5B800', '#10B981', '#3B82F6', '#A855F7', '#F97316'];

const STATUS_BADGE: Record<ClientStatus, string> = {
  Active: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  'Expiring Soon': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Expired: 'bg-red-500/15 text-red-400 border-red-500/30',
  Pending: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
};

const PAY_BADGE: Record<PaymentStatus, string> = {
  Paid: 'text-emerald-400',
  Partial: 'text-amber-300',
  Due: 'text-red-400',
};

export const ClientsAdminPage: React.FC = () => {
  const { clients, siteContent, addClient, updateClient, deleteClient } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [paymentFilter, setPaymentFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GymClient | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState<GymClient['gender']>('Male');
  const [age, setAge] = useState('');
  const [planName, setPlanName] = useState('');
  const [goal, setGoal] = useState('Weight Loss');
  const [startDate, setStartDate] = useState(todayISO());
  const [expiryDate, setExpiryDate] = useState(addMonthsToDate(todayISO(), 1));
  const [totalFee, setTotalFee] = useState('1049');
  const [feePaid, setFeePaid] = useState('1049');
  const [trainerAssigned, setTrainerAssigned] = useState('');
  const [status, setStatus] = useState<ClientStatus>('Active');
  const [source, setSource] = useState<GymClient['source']>('Walk-in');
  const [notes, setNotes] = useState('');

  const openAddModal = () => {
    const defaultPlan = siteContent.plans[0];
    setEditing(null);
    setName('');
    setPhone('');
    setEmail('');
    setGender('Male');
    setAge('');
    setPlanName(defaultPlan?.name || '1 Month');
    setGoal(siteContent.services[0]?.name || 'Weight Loss');
    const st = todayISO();
    setStartDate(st);
    setExpiryDate(addMonthsToDate(st, defaultPlan?.durationMonths || 1));
    setTotalFee(String(defaultPlan?.price ?? 1100));
    setFeePaid(String(defaultPlan?.price ?? 1100));
    setTrainerAssigned(siteContent.contactPerson);
    setStatus('Active');
    setSource('Walk-in');
    setNotes('');
    setModalOpen(true);
  };

  const openEditModal = (c: GymClient) => {
    setEditing(c);
    setName(c.name);
    setPhone(c.phone);
    setEmail(c.email);
    setGender(c.gender);
    setAge(c.age ? String(c.age) : '');
    setPlanName(c.planName);
    setGoal(c.goal);
    setStartDate(c.startDate);
    setExpiryDate(c.expiryDate);
    setTotalFee(String(c.totalFee));
    setFeePaid(String(c.feePaid));
    setTrainerAssigned(c.trainerAssigned || '');
    setStatus(c.status);
    setSource(c.source);
    setNotes(c.notes || '');
    setModalOpen(true);
  };

  const handlePlanSelect = (selectedName: string) => {
    setPlanName(selectedName);
    const found = siteContent.plans.find((p) => p.name === selectedName);
    if (found && !editing) {
      setTotalFee(String(found.price));
      setFeePaid(String(found.price));
      setExpiryDate(addMonthsToDate(startDate, found.durationMonths || 1));
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const totalNum = Math.max(0, Number(totalFee) || 0);
    const paidNum = Math.max(0, Number(feePaid) || 0);
    const payStatus: PaymentStatus =
      paidNum >= totalNum && totalNum > 0 ? 'Paid' : paidNum > 0 ? 'Partial' : 'Due';

    if (editing) {
      updateClient({
        ...editing,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        gender,
        age: age ? Number(age) : undefined,
        planName,
        goal,
        startDate,
        expiryDate,
        totalFee: totalNum,
        feePaid: paidNum,
        paymentStatus: payStatus,
        status,
        trainerAssigned: trainerAssigned.trim(),
        source,
        notes: notes.trim(),
      });
    } else {
      addClient({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        gender,
        age: age ? Number(age) : undefined,
        planName,
        goal,
        startDate,
        expiryDate,
        totalFee: totalNum,
        feePaid: paidNum,
        paymentStatus: payStatus,
        status: status === 'Pending' ? 'Pending' : undefined,
        trainerAssigned: trainerAssigned.trim(),
        source,
        notes: notes.trim(),
      });
    }
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    return clients.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (paymentFilter !== 'All' && c.paymentStatus !== paymentFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.phone.includes(q) ||
          c.planName.toLowerCase().includes(q) ||
          c.goal.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [clients, search, statusFilter, paymentFilter]);

  // Metrics
  const activeCount = clients.filter((c) => c.status === 'Active' || c.status === 'Expiring Soon').length;
  const expiringCount = clients.filter((c) => c.status === 'Expiring Soon').length;
  const expiredOrPending = clients.filter((c) => c.status === 'Expired' || c.status === 'Pending').length;
  const totalCollected = clients.reduce((s, c) => s + c.feePaid, 0);
  const totalDue = clients.reduce((s, c) => s + Math.max(0, c.totalFee - c.feePaid), 0);

  // Chart data
  const goalChartData = useMemo(() => {
    const map: Record<string, number> = {};
    clients.forEach((c) => {
      map[c.goal] = (map[c.goal] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [clients]);

  const statusChartData = useMemo(() => {
    const map: Record<string, number> = { Active: 0, 'Expiring Soon': 0, Expired: 0, Pending: 0 };
    clients.forEach((c) => {
      map[c.status] = (map[c.status] || 0) + 1;
    });
    return Object.entries(map).map(([name, count]) => ({ name, count }));
  }, [clients]);

  const handleExportCSV = () => {
    downloadCSV(
      `7df-clients-${todayISO()}.csv`,
      [
        'ID', 'Name', 'Phone', 'Email', 'Gender', 'Plan', 'Goal', 'Start Date', 'Expiry Date',
        'Total Fee', 'Paid', 'Balance Due', 'Payment Status', 'Status', 'Source', 'Trainer', 'Notes',
      ],
      filtered.map((c) => [
        c.id, c.name, c.phone, c.email, c.gender, c.planName, c.goal, c.startDate, c.expiryDate,
        c.totalFee, c.feePaid, Math.max(0, c.totalFee - c.feePaid), c.paymentStatus, c.status,
        c.source, c.trainerAssigned || '', c.notes || '',
      ])
    );
  };

  const clientWhatsAppUrl = (c: GymClient) => {
    const due = Math.max(0, c.totalFee - c.feePaid);
    const msg =
      c.status === 'Expiring Soon' || c.status === 'Expired'
        ? `Hi ${c.name}! Reminder from *7 Days Fitness Unisex Gym*: Your *${c.planName}* plan (${c.status}) expires on ${formatDateShort(c.expiryDate)}. Renew today to keep your streak going! — ${siteContent.contactPerson}`
        : due > 0
        ? `Hi ${c.name}! Friendly reminder from *7 Days Fitness*: Balance fee of *${formatINR(due)}* is pending for your *${c.planName}* plan. See you at the gym! — ${siteContent.contactPerson}`
        : `Hi ${c.name}! Welcome to *7 Days Fitness Unisex Gym* Balasore! Your *${c.planName}* plan is active till ${formatDateShort(c.expiryDate)}. Let's crush your ${c.goal} goal! 💪`;
    return buildWhatsAppUrl(c.phone, msg);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-crimson">Dedicated Admin Panel #1</p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-white">
              Clients & Members <span className="text-crimson">Tracker</span>
            </h1>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card border border-border hover:border-zinc-500 text-xs font-bold text-zinc-200"
            >
              <Download className="w-4 h-4 text-gold" /> Export CSV
            </button>
            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-xs font-bold shadow-lg"
            >
              <Plus className="w-4 h-4" /> Add New Client
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          <div className="p-4 rounded-2xl bg-card border border-border">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              Total Clients <Users className="w-4 h-4 text-zinc-500" />
            </div>
            <div className="font-display text-4xl font-extrabold text-white mt-1">{clients.length}</div>
          </div>
          <div className="p-4 rounded-2xl bg-card border border-border">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              Active Members <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="font-display text-4xl font-extrabold text-emerald-400 mt-1">{activeCount}</div>
          </div>
          <div className="p-4 rounded-2xl bg-card border border-border">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              Expiring ≤7d <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="font-display text-4xl font-extrabold text-amber-300 mt-1">{expiringCount}</div>
          </div>
          <div className="p-4 rounded-2xl bg-card border border-border">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              Pending / Expired <AlertTriangle className="w-4 h-4 text-red-400" />
            </div>
            <div className="font-display text-4xl font-extrabold text-red-400 mt-1">{expiredOrPending}</div>
          </div>
          <div className="p-4 rounded-2xl bg-card border border-border col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              Fees Collected <Wallet className="w-4 h-4 text-gold" />
            </div>
            <div className="font-display text-3xl font-extrabold text-gold mt-1">{formatINR(totalCollected)}</div>
            <div className="text-[11px] text-red-400">Due: {formatINR(totalDue)}</div>
          </div>
        </div>

        {/* Analytics Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-5 rounded-2xl bg-card border border-border">
            <h3 className="font-display text-xl font-bold uppercase text-white mb-4">Membership Status Breakdown</h3>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusChartData}>
                  <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} />
                  <YAxis stroke="#a1a1aa" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111114', border: '1px solid #27272F', borderRadius: 12 }}
                  />
                  <Bar dataKey="count" fill="#E11D2A" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-card border border-border">
            <h3 className="font-display text-xl font-bold uppercase text-white mb-4">Clients by Fitness Goal</h3>
            <div className="h-52 flex items-center">
              <ResponsiveContainer width="60%" height="100%">
                <PieChart>
                  <Pie
                    data={goalChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={72}
                    paddingAngle={3}
                  >
                    {goalChartData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111114', border: '1px solid #27272F', borderRadius: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="w-[40%] space-y-1.5 text-xs">
                {goalChartData.slice(0, 6).map((g, i) => (
                  <div key={g.name} className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-zinc-300 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                      />
                      {g.name}
                    </span>
                    <span className="font-bold text-white">{g.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, plan, goal, or ID..."
              className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-crimson"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-card border border-border rounded-xl px-4 py-2.5 text-xs font-semibold text-white focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Expiring Soon">Expiring Soon</option>
            <option value="Expired">Expired</option>
            <option value="Pending">Pending Leads</option>
          </select>
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="bg-card border border-border rounded-xl px-4 py-2.5 text-xs font-semibold text-white focus:outline-none"
          >
            <option value="All">All Payments</option>
            <option value="Paid">Paid</option>
            <option value="Partial">Partial</option>
            <option value="Due">Due</option>
          </select>
        </div>

        {/* Client Table */}
        <div className="rounded-2xl bg-card border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-obsidian/80 border-b border-border text-[11px] uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="py-3.5 px-4">Client</th>
                  <th className="py-3.5 px-4">Plan & Goal</th>
                  <th className="py-3.5 px-4">Duration</th>
                  <th className="py-3.5 px-4">Payment</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Source</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-zinc-500 text-sm">
                      No clients match your filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((c) => {
                    const balance = Math.max(0, c.totalFee - c.feePaid);
                    return (
                      <tr key={c.id} className="hover:bg-surface/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">{c.name}</div>
                          <div className="text-xs text-zinc-400">{c.phone} • {c.gender}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-zinc-200 text-xs">{c.planName}</div>
                          <div className="text-[11px] text-gold">{c.goal}</div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-zinc-300 whitespace-nowrap">
                          <div>Start: {formatDateShort(c.startDate)}</div>
                          <div className="text-zinc-400">Exp: {formatDateShort(c.expiryDate)}</div>
                        </td>
                        <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                          <div className={`font-bold ${PAY_BADGE[c.paymentStatus]}`}>
                            {c.paymentStatus} ({formatINR(c.feePaid)} / {formatINR(c.totalFee)})
                          </div>
                          {balance > 0 && (
                            <div className="text-[11px] text-red-400">Due: {formatINR(balance)}</div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block text-[11px] font-bold px-2.5 py-1 rounded-full border ${STATUS_BADGE[c.status]}`}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-zinc-400 whitespace-nowrap">{c.source}</td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <a
                              href={clientWhatsAppUrl(c)}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Send WhatsApp reminder / welcome"
                              className="p-2 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366]/30 text-[#25D366]"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                            <button
                              onClick={() => openEditModal(c)}
                              title="Edit client"
                              className="p-2 rounded-lg bg-obsidian border border-border hover:border-zinc-500 text-zinc-300 hover:text-white"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Delete client "${c.name}"?`)) deleteClient(c.id);
                              }}
                              title="Delete client"
                              className="p-2 rounded-lg bg-obsidian border border-border hover:border-red-500 text-zinc-400 hover:text-red-400"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add / Edit Client Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-surface border border-border shadow-2xl">
            <div className="px-6 py-4 bg-card border-b border-border flex items-center justify-between">
              <h3 className="font-display text-2xl font-extrabold uppercase text-white">
                {editing ? 'Edit Client Record' : 'Add New Client'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl bg-obsidian border border-border text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Full Name *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Phone / WhatsApp *</label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">Gender</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as GymClient['gender'])}
                      className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-sm text-white"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1">Age</label>
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-sm text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Membership Plan</label>
                  <select
                    value={planName}
                    onChange={(e) => handlePlanSelect(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
                  >
                    {siteContent.plans.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name} ({formatINR(p.price)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Fitness Goal / Service</label>
                  <select
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-white"
                  >
                    {siteContent.services.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Expiry Date</label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Total Fee (₹)</label>
                  <input
                    type="number"
                    value={totalFee}
                    onChange={(e) => setTotalFee(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Fee Paid (₹)</label>
                  <input
                    type="number"
                    value={feePaid}
                    onChange={(e) => setFeePaid(e.target.value)}
                    className="w-full bg-card border border-border rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ClientStatus)}
                    className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-sm text-white"
                  >
                    <option value="Active">Active (Auto from expiry)</option>
                    <option value="Pending">Pending Lead</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Source</label>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value as GymClient['source'])}
                    className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-sm text-white"
                  >
                    <option value="Walk-in">Walk-in</option>
                    <option value="Website Booking">Website Booking</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Instagram">Instagram</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Trainer Assigned</label>
                  <input
                    value={trainerAssigned}
                    onChange={(e) => setTrainerAssigned(e.target.value)}
                    placeholder="e.g. Biplab"
                    className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred batch, medical notes, balance due date..."
                  className="w-full bg-card border border-border rounded-xl px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-card border border-border text-sm font-semibold text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-crimson hover:bg-crimson-dark text-white text-sm font-bold"
                >
                  {editing ? 'Save Changes' : 'Add Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
