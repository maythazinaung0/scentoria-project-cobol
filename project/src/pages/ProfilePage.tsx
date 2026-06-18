import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserCircle, ShoppingBag, Heart, ChevronDown, ChevronUp,
  Clock, CheckCircle, XCircle, Package, ArrowRight, Hourglass,
  Wallet, Plus, Send,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Order, ScentProfile, formatMMK } from '../lib/supabase';

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-nature-sage/30 text-nature-olive',
  processing: 'bg-nature-blue/30 text-nature-blue',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

const STATUS_ICONS: Record<string, React.ElementType> = {
  pending: Clock,
  processing: Hourglass,
  completed: CheckCircle,
  cancelled: XCircle,
};

const TOPUP_STATUS_STYLES: Record<string, string> = {
  pending: 'bg-nature-sage/30 text-nature-olive',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  kpay: 'KBZ Pay',
  wave: 'Wave Money',
  other: 'Other',
};

type FavScent = { id: string; scent_profile_id: string; scent_profiles: ScentProfile };
type TopupRequest = { id: string; amount: number; status: string; payment_method: string; note: string | null; admin_note: string | null; created_at: string };

export default function ProfilePage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [favScents, setFavScents] = useState<FavScent[]>([]);
  const [profileName, setProfileName] = useState('');
  const [walletBalance, setWalletBalance] = useState(0);
  const [topupRequests, setTopupRequests] = useState<TopupRequest[]>([]);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [topupAmount, setTopupAmount] = useState('');
  const [topupMethod, setTopupMethod] = useState<'kpay' | 'wave' | 'other'>('kpay');
  const [topupNote, setTopupNote] = useState('');
  const [topupLoading, setTopupLoading] = useState(false);
  const [topupError, setTopupError] = useState('');
  const [topupSuccess, setTopupSuccess] = useState(false);
  const [showTopupForm, setShowTopupForm] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate('/login'); return; }
    if (isAdmin) { navigate('/admin'); return; }
    loadData();
  }, [user, isAdmin, authLoading]);

  async function loadData() {
    const [{ data: profile }, { data: orderData }, { data: favData }, { data: topupData }] = await Promise.all([
      supabase.from('customer_profiles').select('full_name, wallet_balance').eq('id', user!.id).maybeSingle(),
      supabase.from('orders').select('*, order_items(*)').eq('user_id', user!.id).order('created_at', { ascending: false }),
      supabase.from('favourite_scents').select('id, scent_profile_id, scent_profiles(*)').eq('user_id', user!.id),
      supabase.from('wallet_topup_requests').select('id, amount, status, payment_method, note, admin_note, created_at').eq('user_id', user!.id).order('created_at', { ascending: false }),
    ]);
    setProfileName(profile?.full_name ?? '');
    setWalletBalance(profile?.wallet_balance ?? 0);
    setOrders((orderData as Order[]) ?? []);
    setFavScents((favData as any) ?? []);
    setTopupRequests((topupData as TopupRequest[]) ?? []);
    setLoading(false);
  }

  async function removeFavourite(favId: string) {
    await supabase.from('favourite_scents').delete().eq('id', favId);
    setFavScents(prev => prev.filter(f => f.id !== favId));
  }

  async function submitTopup(e: React.FormEvent) {
    e.preventDefault();
    const amount = parseInt(topupAmount.replace(/,/g, ''), 10);
    if (!amount || amount < 1000) { setTopupError('Minimum top-up amount is 1,000 MMK.'); return; }
    if (amount > 10000000) { setTopupError('Maximum top-up request is 10,000,000 MMK.'); return; }

    setTopupLoading(true); setTopupError('');
    const { error } = await supabase.from('wallet_topup_requests').insert({
      user_id: user!.id,
      amount,
      payment_method: topupMethod,
      note: topupNote.trim() || null,
    });
    if (error) { setTopupError('Failed to submit request. Please try again.'); setTopupLoading(false); return; }

    setTopupAmount(''); setTopupMethod('kpay'); setTopupNote(''); setTopupSuccess(true); setTopupLoading(false);
    setShowTopupForm(false);
    setTimeout(() => setTopupSuccess(false), 4000);
    loadData();
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-nature-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-nature-olive border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const displayName = profileName || user?.email?.split('@')[0] || 'Customer';
  const pendingTopup = topupRequests.filter(r => r.status === 'pending').reduce((s, r) => s + r.amount, 0);

  return (
    <div className="min-h-screen bg-nature-bg text-nature-dark pt-24 pb-20">
      <div className="max-w-3xl mx-auto px-4 space-y-10">

        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-nature-sage/30 border border-nature-border rounded-2xl flex items-center justify-center flex-shrink-0">
            <UserCircle className="w-9 h-9 text-nature-olive" />
          </div>
          <div>
            <h1 className="font-serif text-3xl text-nature-dark">Welcome back, {displayName}</h1>
            <p className="text-nature-muted text-sm mt-0.5">{user?.email}</p>
          </div>
        </div>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <Wallet className="w-4 h-4 text-nature-olive" />
            <h2 className="text-nature-olive text-sm tracking-widest uppercase">Virtual Wallet</h2>
          </div>

          <div className="bg-nature-card border border-nature-border rounded-2xl p-6 mb-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-nature-muted text-xs tracking-widest uppercase mb-1">Available Balance</p>
                <p className="font-serif text-4xl text-nature-olive">{formatMMK(walletBalance)}</p>
                {pendingTopup > 0 && (
                  <p className="text-nature-tan text-xs mt-1.5 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    +{formatMMK(pendingTopup)} pending approval
                  </p>
                )}
              </div>
              <button
                onClick={() => { setShowTopupForm(v => !v); setTopupError(''); }}
                className="flex items-center gap-2 bg-nature-sage/30 border border-nature-border hover:bg-nature-sage/50 text-nature-olive px-4 py-2.5 rounded-xl text-sm transition-colors"
              >
                <Plus className="w-4 h-4" /> Top Up Wallet
              </button>
            </div>

            {showTopupForm && (
              <form onSubmit={submitTopup} className="mt-5 pt-5 border-t border-nature-border space-y-3">
                <p className="text-nature-dark text-xs tracking-wider uppercase">Request Top-Up</p>
                <p className="text-nature-muted text-xs">Enter the amount you have transferred. Admin will verify and approve.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-nature-muted text-xs mb-1">Amount (MMK) *</label>
                    <input
                      required
                      type="number"
                      min={1000}
                      step={1000}
                      value={topupAmount}
                      onChange={e => setTopupAmount(e.target.value)}
                      placeholder="e.g. 50000"
                      className="w-full bg-nature-bg border border-nature-border focus:border-nature-olive/50 rounded-lg px-4 py-2.5 text-nature-dark text-sm outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-nature-muted text-xs mb-1">Payment Method *</label>
                    <div className="flex gap-2">
                      {([
                        { value: 'kpay', label: 'KBZ Pay', icon: 'K' },
                        { value: 'wave', label: 'Wave Money', icon: 'W' },
                        { value: 'other', label: 'Other', icon: 'O' },
                      ] as const).map(m => (
                        <button
                          key={m.value}
                          type="button"
                          onClick={() => setTopupMethod(m.value)}
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs transition-colors ${
                            topupMethod === m.value
                              ? 'bg-nature-sage/30 border-nature-olive/50 text-nature-olive'
                              : 'border-nature-border text-nature-muted hover:border-nature-tan hover:text-nature-dark'
                          }`}
                        >
                          <span className="w-5 h-5 rounded-full bg-nature-bg flex items-center justify-center text-[10px] font-bold text-nature-subtle">{m.icon}</span>
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-nature-muted text-xs mb-1">Payment Reference / Note</label>
                    <input
                      type="text"
                      value={topupNote}
                      onChange={e => setTopupNote(e.target.value)}
                      placeholder="e.g. KPay ref #12345"
                      className="w-full bg-nature-bg border border-nature-border focus:border-nature-olive/50 rounded-lg px-4 py-2.5 text-nature-dark text-sm outline-none transition-colors"
                    />
                  </div>
                </div>
                {topupError && <p className="text-red-600 text-xs">{topupError}</p>}
                <div className="flex gap-2">
                  <button type="submit" disabled={topupLoading}
                    className="flex items-center gap-2 bg-nature-olive hover:bg-nature-olive-dark disabled:opacity-60 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
                  >
                    <Send className="w-4 h-4" /> {topupLoading ? 'Sending...' : 'Send Request'}
                  </button>
                  <button type="button" onClick={() => setShowTopupForm(false)} className="px-4 py-2.5 text-nature-muted hover:text-nature-dark text-sm transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {topupSuccess && (
              <div className="mt-4 bg-nature-sage/20 border border-nature-sage/40 rounded-xl px-4 py-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-nature-olive flex-shrink-0" />
                <p className="text-nature-olive text-sm">Top-up request sent! Admin will review and approve it shortly.</p>
              </div>
            )}
          </div>

          {topupRequests.length > 0 && (
            <div className="space-y-2">
              <p className="text-nature-muted text-xs tracking-wider uppercase mb-2">Request History</p>
              {topupRequests.slice(0, 5).map(req => {
                const statusStyle = TOPUP_STATUS_STYLES[req.status] ?? 'bg-nature-parchment text-nature-muted';
                return (
                  <div key={req.id} className="flex items-center justify-between bg-nature-card border border-nature-border rounded-xl px-4 py-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-nature-dark text-sm font-medium">+{formatMMK(req.amount)}</p>
                        <span className="text-nature-muted text-xs bg-nature-sage/20 px-1.5 py-0.5 rounded">
                          {PAYMENT_METHOD_LABELS[req.payment_method] ?? req.payment_method}
                        </span>
                      </div>
                      <p className="text-nature-muted text-xs">{new Date(req.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                      {req.admin_note && <p className="text-nature-dark text-xs mt-0.5">Admin: {req.admin_note}</p>}
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full capitalize ${statusStyle}`}>{req.status}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <ShoppingBag className="w-4 h-4 text-nature-olive" />
            <h2 className="text-nature-olive text-sm tracking-widest uppercase">Order History</h2>
            <span className="ml-auto text-nature-muted text-xs">{orders.length} order{orders.length !== 1 ? 's' : ''}</span>
          </div>

          {orders.length === 0 ? (
            <div className="bg-nature-card border border-nature-border rounded-2xl p-10 text-center">
              <Package className="w-10 h-10 text-nature-sand mx-auto mb-3" />
              <p className="text-nature-muted text-sm mb-4">You haven't placed any orders yet.</p>
              <Link to="/products" className="text-nature-olive hover:text-nature-olive-dark text-sm transition-colors">Browse fragrances</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map(order => {
                const StatusIcon = STATUS_ICONS[order.status] ?? Clock;
                const isExpanded = expandedOrder === order.id;
                return (
                  <div key={order.id} className="bg-nature-card border border-nature-border rounded-2xl overflow-hidden">
                    <button
                      className="w-full flex items-center justify-between px-5 py-4 hover:bg-nature-sage/10 transition-colors text-left"
                      onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                    >
                      <div>
                        <p className="text-nature-dark text-sm font-medium">
                          Order <span className="font-mono text-nature-muted text-xs">#{order.id.slice(0, 8).toUpperCase()}</span>
                        </p>
                        <p className="text-nature-muted text-xs mt-0.5">
                          {new Date(order.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-nature-olive font-semibold text-sm">{formatMMK(order.total_amount)}</span>
                        <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full ${STATUS_STYLES[order.status]}`}>
                          <StatusIcon className="w-3 h-3" />
                          <span className="capitalize hidden sm:inline">{order.status}</span>
                        </span>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-nature-muted" /> : <ChevronDown className="w-4 h-4 text-nature-muted" />}
                      </div>
                    </button>
                    {isExpanded && (
                      <div className="border-t border-nature-border px-5 py-4 space-y-3">
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-nature-muted mb-3">
                          <span>Ship to: <span className="text-nature-dark">{order.customer_name}</span></span>
                          <span>Phone: <span className="text-nature-dark">{order.customer_phone}</span></span>
                          <span className="col-span-2">Address: <span className="text-nature-dark">{order.customer_address}</span></span>
                        </div>
                        {(order.order_items ?? []).map(item => (
                          <div key={item.id} className="flex items-center justify-between gap-3 py-2 border-t border-nature-border/60">
                            <div>
                              <p className="text-nature-dark text-sm">{item.product_name}</p>
                              <p className="text-nature-muted text-xs">{item.brand} - {item.size} - qty {item.quantity}</p>
                            </div>
                            <span className="text-nature-olive text-sm font-medium flex-shrink-0">{formatMMK(item.unit_price * item.quantity)}</span>
                          </div>
                        ))}
                        <div className="flex justify-end pt-1 border-t border-nature-border/60">
                          <span className="text-nature-olive font-semibold text-sm">Total: {formatMMK(order.total_amount)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <Heart className="w-4 h-4 text-nature-olive" />
            <h2 className="text-nature-olive text-sm tracking-widest uppercase">Favourite Scents</h2>
            <span className="ml-auto text-nature-muted text-xs">{favScents.length} saved</span>
          </div>
          {favScents.length === 0 ? (
            <div className="bg-nature-card border border-nature-border rounded-2xl p-10 text-center">
              <Heart className="w-10 h-10 text-nature-sand mx-auto mb-3" />
              <p className="text-nature-muted text-sm mb-4">No favourite scents saved yet.</p>
              <Link to="/scents" className="text-nature-olive hover:text-nature-olive-dark text-sm transition-colors">Explore scent profiles</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {favScents.map(fav => (
                <div key={fav.id} className="group bg-nature-card border border-nature-border hover:border-nature-olive/50 rounded-2xl p-4 flex items-center gap-4 transition-all">
                  <div className="w-12 h-12 bg-nature-sage/30 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Heart className="w-5 h-5 text-nature-olive" fill="currentColor" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-nature-dark font-medium text-sm truncate">{fav.scent_profiles.name}</p>
                    <p className="text-nature-muted text-xs line-clamp-1 mt-0.5">{fav.scent_profiles.description}</p>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link to={`/scents/${fav.scent_profile_id}`} className="text-nature-muted hover:text-nature-olive transition-colors p-1">
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <button onClick={() => removeFavourite(fav.id)} className="text-nature-subtle hover:text-red-500 transition-colors p-1" title="Remove">
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <UserCircle className="w-4 h-4 text-nature-muted" />
            <h2 className="text-nature-olive text-sm tracking-widest uppercase">Additional Info</h2>
          </div>
          <div className="bg-nature-card border border-nature-border rounded-2xl p-8 text-center">
            <div className="inline-flex items-center gap-2 bg-nature-sage/20 border border-nature-sage/30 text-nature-olive text-xs px-4 py-2 rounded-full mb-3">
              <Clock className="w-3 h-3" /> Coming Soon
            </div>
            <p className="text-nature-muted text-sm leading-relaxed max-w-sm mx-auto">
              Edit your delivery address, phone number, and personal preferences - shipping soon.
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}
