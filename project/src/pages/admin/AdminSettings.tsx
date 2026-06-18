import { useEffect, useState } from 'react';
import { Settings, UserPlus, Trash2, Shield, AlertTriangle, RefreshCw, Users, Mail } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import AdminLayout from './AdminLayout';

type AdminUser = {
  user_id: string;
  created_at: string;
  customer_profiles?: { full_name: string | null; email: string | null } | null;
};

export default function AdminSettings() {
  const { user: currentUser } = useAuth();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [addEmail, setAddEmail] = useState('');
  const [addLoading, setAddLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from('admin_users')
      .select('*, customer_profiles(full_name, email)')
      .order('created_at', { ascending: true });
    setAdmins((data as AdminUser[]) ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleAddAdmin(e: React.FormEvent) {
    e.preventDefault();
    const email = addEmail.trim().toLowerCase();
    if (!email) return;

    setAddLoading(true);
    setError('');
    setSuccess('');

    // Look up the user by email in customer_profiles
    const { data: profile } = await supabase
      .from('customer_profiles')
      .select('id, full_name, email')
      .eq('email', email)
      .maybeSingle();

    if (!profile) {
      setError(`No account found with email "${email}". The person must sign up first before being granted admin access.`);
      setAddLoading(false);
      return;
    }

    if (profile.id === currentUser?.id) {
      setError('You are already an admin.');
      setAddLoading(false);
      return;
    }

    // Check if already admin
    const { data: existing } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', profile.id)
      .maybeSingle();

    if (existing) {
      setError(`${profile.full_name || email} is already an admin.`);
      setAddLoading(false);
      return;
    }

    const { error: insertErr } = await supabase
      .from('admin_users')
      .insert({ user_id: profile.id });

    if (insertErr) {
      setError('Failed to add admin: ' + insertErr.message);
      setAddLoading(false);
      return;
    }

    setSuccess(`${profile.full_name || email} has been granted admin access.`);
    setAddEmail('');
    setAddLoading(false);
    load();
  }

  async function handleRemoveAdmin(userId: string, name: string) {
    if (userId === currentUser?.id) {
      setError('You cannot remove your own admin access. Ask another admin to remove you.');
      return;
    }

    setDeleteLoading(userId);
    const { error: delErr } = await supabase
      .from('admin_users')
      .delete()
      .eq('user_id', userId);

    if (delErr) {
      setError('Failed to remove admin: ' + delErr.message);
    } else {
      setSuccess(`${name} has been removed from admin access.`);
    }
    setDeleteLoading(null);
    load();
  }

  return (
    <AdminLayout>
      <div className="text-stone-100 space-y-8 max-w-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-amber-100">Admin Settings</h1>
            <p className="text-stone-500 text-sm mt-0.5">Manage who has access to the admin panel</p>
          </div>
          <button onClick={load} className="flex items-center gap-2 border border-stone-700 hover:border-amber-700 text-stone-400 hover:text-amber-300 text-xs px-4 py-2 rounded-lg transition-colors">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="bg-red-900/15 border border-red-900/30 rounded-xl px-4 py-3 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
            <button onClick={() => setError('')} className="text-red-400/60 hover:text-red-400 text-xs">Dismiss</button>
          </div>
        )}
        {success && (
          <div className="bg-emerald-900/15 border border-emerald-900/30 rounded-xl px-4 py-3 flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <p className="text-emerald-400 text-sm flex-1">{success}</p>
            <button onClick={() => setSuccess('')} className="text-emerald-400/60 hover:text-emerald-400 text-xs">Dismiss</button>
          </div>
        )}

        {/* Add admin form */}
        <div className="bg-stone-900/60 border border-amber-900/15 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <UserPlus className="w-4 h-4 text-amber-400" />
            <h2 className="text-amber-200 text-sm tracking-widest uppercase">Add Admin</h2>
          </div>
          <p className="text-stone-500 text-xs mb-4">
            Enter the email address of an existing account. They must have signed up on the store first.
          </p>
          <form onSubmit={handleAddAdmin} className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-600" />
                <input
                  required
                  type="email"
                  value={addEmail}
                  onChange={e => setAddEmail(e.target.value)}
                  placeholder="user@example.com"
                  className="w-full bg-stone-800/60 border border-stone-700 focus:border-amber-500/50 rounded-lg pl-10 pr-4 py-2.5 text-stone-200 text-sm outline-none transition-colors"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={addLoading}
              className="flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-stone-950 font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors whitespace-nowrap"
            >
              {addLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
              Grant Access
            </button>
          </form>
        </div>

        {/* Current admins */}
        <div className="bg-stone-900/60 border border-amber-900/15 rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-amber-900/15">
            <Users className="w-4 h-4 text-amber-400" />
            <h2 className="text-amber-200 text-sm tracking-widest uppercase">Admin Accounts</h2>
            <span className="ml-auto text-stone-600 text-xs">{admins.length} admin{admins.length !== 1 ? 's' : ''}</span>
          </div>

          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-14 bg-stone-800/40 rounded-lg animate-pulse" />)}
            </div>
          ) : admins.length === 0 ? (
            <div className="p-10 text-center">
              <Settings className="w-10 h-10 text-stone-700 mx-auto mb-3" />
              <p className="text-stone-500 text-sm">No admin accounts found.</p>
            </div>
          ) : (
            <div className="divide-y divide-stone-800/40">
              {admins.map(admin => {
                const isSelf = admin.user_id === currentUser?.id;
                const profile = admin.customer_profiles;
                const name = profile?.full_name || profile?.email || 'Unknown';
                const email = profile?.email || '—';
                const isDeleting = deleteLoading === admin.user_id;

                return (
                  <div key={admin.user_id} className="flex items-center justify-between px-6 py-4 hover:bg-stone-800/20 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${isSelf ? 'bg-amber-900/30' : 'bg-stone-800/60'}`}>
                        <Shield className={`w-4 h-4 ${isSelf ? 'text-amber-400' : 'text-stone-500'}`} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-stone-200 text-sm font-medium truncate">{name}</p>
                          {isSelf && (
                            <span className="text-[10px] bg-amber-500/15 border border-amber-500/30 text-amber-400 px-1.5 py-0.5 rounded tracking-wider">YOU</span>
                          )}
                        </div>
                        <p className="text-stone-500 text-xs truncate">{email}</p>
                        <p className="text-stone-700 text-[10px] mt-0.5">
                          Added {new Date(admin.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                    </div>

                    {!isSelf && (
                      <button
                        onClick={() => {
                          if (confirm(`Remove admin access from ${name}? They will no longer be able to access the admin panel.`)) {
                            handleRemoveAdmin(admin.user_id, name);
                          }
                        }}
                        disabled={isDeleting || admins.length <= 1}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-900/30 text-red-400/70 hover:text-red-400 hover:bg-red-900/10 text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        title={admins.length <= 1 ? 'Cannot remove the last admin' : 'Remove admin access'}
                      >
                        {isDeleting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                        Remove
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Info note */}
        <div className="bg-stone-900/30 border border-stone-800/40 rounded-xl px-5 py-4">
          <p className="text-stone-500 text-xs leading-relaxed">
            <strong className="text-stone-400">Note:</strong> To change your own admin email address, you need to update your account email through Supabase Auth. The admin panel controls who has admin access, not the underlying account credentials. To add a new admin, they must first create an account on the store (sign up as a customer), then you can grant them admin access here.
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}
