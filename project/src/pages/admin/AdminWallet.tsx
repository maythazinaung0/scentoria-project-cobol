import { useEffect, useState } from 'react';
import { Wallet, CheckCircle, XCircle, Clock, RefreshCw, User } from 'lucide-react';
import { supabase, formatMMK } from '../../lib/supabase';
import AdminLayout from './AdminLayout';

type TopupRequest = {
  id: string;
  user_id: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  payment_method: string;
  note: string | null;
  admin_note: string | null;
  created_at: string;
  resolved_at: string | null;
  customer_profiles?: { full_name: string | null; email: string | null; wallet_balance: number };
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  kpay: 'KBZ Pay',
  wave: 'Wave Money',
  other: 'Other',
};

const STATUS_STYLE: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  approved: 'bg-nature-sage/30 text-nature-olive border-nature-sage/40',
  rejected: 'bg-red-100 text-red-700 border-red-200',
};

export default function AdminWallet() {
  const [requests, setRequests] = useState<TopupRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from('wallet_topup_requests')
      .select('*, customer_profiles(full_name, email, wallet_balance)')
      .order('created_at', { ascending: false });

    let results = (data as TopupRequest[]) ?? [];

    const missingProfiles = results.filter(r => !r.customer_profiles);
    if (missingProfiles.length > 0) {
      const userIds = [...new Set(missingProfiles.map(r => r.user_id))];
      const { data: profiles } = await supabase
        .from('customer_profiles')
        .select('id, full_name, email, wallet_balance')
        .in('id', userIds);
      const profileMap = new Map((profiles ?? []).map(p => [p.id, p]));
      results = results.map(r => ({
        ...r,
        customer_profiles: r.customer_profiles ?? profileMap.get(r.user_id) as TopupRequest['customer_profiles'] ?? undefined,
      }));
    }

    setRequests(results);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleApprove(req: TopupRequest) {
    setActionLoading(req.id);

    const newBalance = (req.customer_profiles?.wallet_balance ?? 0) + req.amount;
    const { error: walletErr } = await supabase
      .from('customer_profiles')
      .update({ wallet_balance: newBalance })
      .eq('id', req.user_id);

    if (walletErr) { setActionLoading(null); return; }

    await supabase.from('wallet_topup_requests').update({
      status: 'approved',
      admin_note: adminNotes[req.id] ?? null,
      resolved_at: new Date().toISOString(),
    }).eq('id', req.id);

    setActionLoading(null);
    load();
  }

  async function handleReject(req: TopupRequest) {
    setActionLoading(req.id);
    await supabase.from('wallet_topup_requests').update({
      status: 'rejected',
      admin_note: adminNotes[req.id] ?? null,
      resolved_at: new Date().toISOString(),
    }).eq('id', req.id);
    setActionLoading(null);
    load();
  }

  const filtered = filter === 'all' ? requests : requests.filter(r => r.status === filter);
  const pendingCount = requests.filter(r => r.status === 'pending').length;

  return (
    <AdminLayout>
      <div className="text-nature-dark space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-nature-dark">Wallet Top-Up Requests</h1>
            <p className="text-nature-muted text-sm mt-0.5">Review and approve customer wallet top-up requests</p>
          </div>
          <button onClick={load} className="flex items-center gap-2 border border-nature-border hover:border-nature-olive/50 text-nature-muted hover:text-nature-olive text-xs px-4 py-2 rounded-lg transition-colors">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        <div className="flex gap-2 flex-wrap">
          {(['pending', 'approved', 'rejected', 'all'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl border transition-colors capitalize ${
                filter === f
                  ? 'bg-nature-sage/30 border-nature-olive/40 text-nature-olive'
                  : 'border-nature-sand text-nature-muted hover:text-nature-dark hover:border-nature-tan'
              }`}
            >
              {f}
              {f === 'pending' && pendingCount > 0 && (
                <span className="bg-nature-olive text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {pendingCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="bg-nature-card rounded-2xl h-24 animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-nature-card border border-nature-border rounded-2xl p-16 text-center">
            <Wallet className="w-10 h-10 text-nature-sand mx-auto mb-3" />
            <p className="text-nature-muted text-sm">No {filter === 'all' ? '' : filter} requests found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(req => {
              const isLoading = actionLoading === req.id;
              const profile = req.customer_profiles;
              return (
                <div key={req.id} className="bg-nature-card border border-nature-border rounded-2xl p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 bg-nature-sage/30 rounded-xl flex items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-nature-olive" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-nature-dark font-medium text-sm">{profile?.full_name ?? 'Unknown'}</p>
                        <p className="text-nature-muted text-xs truncate">{profile?.email ?? '—'}</p>
                        <p className="text-nature-muted text-xs mt-0.5">
                          Current balance: <span className="text-nature-olive">{formatMMK(profile?.wallet_balance ?? 0)}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      <div className="text-right">
                        <p className="text-nature-olive font-bold text-xl">+{formatMMK(req.amount)}</p>
                        <p className="text-nature-muted text-xs">{PAYMENT_METHOD_LABELS[req.payment_method] ?? req.payment_method} · {new Date(req.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border capitalize ${STATUS_STYLE[req.status]}`}>
                        {req.status === 'pending' && <Clock className="w-3 h-3" />}
                        {req.status === 'approved' && <CheckCircle className="w-3 h-3" />}
                        {req.status === 'rejected' && <XCircle className="w-3 h-3" />}
                        {req.status}
                      </span>
                    </div>
                  </div>

                  {req.note && (
                    <div className="mt-3 bg-nature-bg rounded-lg px-3 py-2">
                      <p className="text-nature-muted text-xs tracking-wider mb-0.5">CUSTOMER NOTE</p>
                      <p className="text-nature-dark text-sm">{req.note}</p>
                    </div>
                  )}

                  {req.status !== 'pending' && req.admin_note && (
                    <div className="mt-2 bg-nature-sage/10 rounded-lg px-3 py-2">
                      <p className="text-nature-muted text-xs tracking-wider mb-0.5">ADMIN NOTE</p>
                      <p className="text-nature-dark text-sm">{req.admin_note}</p>
                    </div>
                  )}

                  {req.status === 'pending' && (
                    <div className="mt-4 flex flex-wrap items-end gap-3 pt-4 border-t border-nature-border/50">
                      <div className="flex-1 min-w-48">
                        <label className="block text-nature-muted text-xs tracking-wider mb-1.5">Admin Note (optional)</label>
                        <input
                          type="text"
                          value={adminNotes[req.id] ?? ''}
                          onChange={e => setAdminNotes(n => ({ ...n, [req.id]: e.target.value }))}
                          placeholder="e.g. Payment confirmed via KPay"
                          className="w-full bg-nature-bg border border-nature-border focus:border-nature-olive/50 rounded-lg px-3 py-2 text-nature-dark text-sm outline-none transition-colors"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleReject(req)}
                          disabled={isLoading}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 text-sm transition-colors disabled:opacity-50"
                        >
                          <XCircle className="w-4 h-4" /> Reject
                        </button>
                        <button
                          onClick={() => handleApprove(req)}
                          disabled={isLoading}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-nature-olive text-white hover:bg-nature-olive-dark text-sm transition-colors disabled:opacity-50"
                        >
                          {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                          Approve
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
