import { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, ShoppingBag, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import ScentoriaLogo from '../components/ScentoriaLogo';

export default function AuthPage() {
  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect');
  const isCheckoutRedirect = redirectTo === '/checkout';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (tab === 'signin') {
      const { error: err } = await signIn(email, password);
      if (err) { setError(err.message); setLoading(false); return; }

      const { data: session } = await supabase.auth.getUser();
      if (session?.user) {
        const { data: adminRow } = await supabase
          .from('admin_users')
          .select('user_id')
          .eq('user_id', session.user.id)
          .maybeSingle();
        if (adminRow) { navigate('/admin'); return; }
      }
      navigate(redirectTo || '/');
    } else {
      if (!fullName.trim()) { setError('Full name is required.'); setLoading(false); return; }
      const { error: err } = await signUp(email, password, fullName);
      if (err) { setError(err.message); setLoading(false); return; }
      navigate(redirectTo || '/');
    }
  }

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 pt-16 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {isCheckoutRedirect && (
          <div className="bg-amber-900/15 border border-amber-500/30 rounded-xl px-4 py-3 mb-6 flex items-center gap-3">
            <ShoppingBag className="w-5 h-5 text-amber-400 flex-shrink-0" />
            <div>
              <p className="text-amber-300 text-sm font-medium">Continue your checkout</p>
              <p className="text-stone-500 text-xs">Sign in or register — your cart items are saved.</p>
            </div>
          </div>
        )}
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2.5 mb-3">
            <ScentoriaLogo className="w-7 h-8 text-amber-400" />
            <span className="font-serif text-2xl tracking-widest text-amber-100">SCENTORIA</span>
          </div>
          <p className="text-stone-500 text-sm">Your gateway to premium fragrances</p>
        </div>

        <div className="bg-stone-900/60 border border-amber-900/20 rounded-2xl overflow-hidden">
          {/* Tabs */}
          <div className="grid grid-cols-2">
            {(['signin', 'signup'] as const).map(t => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(''); }}
                className={`py-4 text-sm tracking-widest uppercase transition-colors ${
                  tab === t
                    ? 'bg-amber-500/10 text-amber-300 border-b-2 border-amber-500'
                    : 'text-stone-500 hover:text-stone-300 border-b border-stone-800'
                }`}
              >
                {t === 'signin' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {tab === 'signup' && (
              <div>
                <label className="block text-stone-400 text-xs tracking-wider mb-1.5">Full Name *</label>
                <input
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="w-full bg-stone-800/60 border border-stone-700 focus:border-amber-500/50 rounded-lg px-4 py-3 text-stone-200 text-sm outline-none transition-colors"
                  placeholder="Ma Aye Aye"
                />
              </div>
            )}
            <div>
              <label className="block text-stone-400 text-xs tracking-wider mb-1.5">Email *</label>
              <input
                required
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-stone-800/60 border border-stone-700 focus:border-amber-500/50 rounded-lg px-4 py-3 text-stone-200 text-sm outline-none transition-colors"
                placeholder="email@example.com"
              />
            </div>
            <div>
              <label className="block text-stone-400 text-xs tracking-wider mb-1.5">Password *</label>
              <div className="relative">
                <input
                  required
                  type={showPw ? 'text' : 'password'}
                  minLength={6}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-stone-800/60 border border-stone-700 focus:border-amber-500/50 rounded-lg px-4 py-3 pr-10 text-stone-200 text-sm outline-none transition-colors"
                  placeholder="Min. 6 characters"
                />
                <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-300 transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && <p className="text-red-400 text-sm bg-red-900/10 border border-red-900/20 rounded px-3 py-2">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-stone-950 font-semibold py-3 rounded-xl transition-colors tracking-widest text-sm mt-2"
            >
              {loading ? '...' : tab === 'signin' ? 'SIGN IN' : 'CREATE ACCOUNT'}
            </button>

            {tab === 'signup' && (
              <p className="text-stone-500 text-xs text-center">
                By registering you agree to our terms and can checkout securely.
              </p>
            )}
          </form>
        </div>

        <p className="text-center mt-6 text-stone-500 text-sm">
          {tab === 'signin' ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={() => { setTab(tab === 'signin' ? 'signup' : 'signin'); setError(''); }} className="text-amber-400 hover:text-amber-300 transition-colors">
            {tab === 'signin' ? 'Register' : 'Sign In'}
          </button>
        </p>

        <p className="text-center mt-4">
          <Link to="/" className="text-stone-600 hover:text-stone-400 text-xs transition-colors">← Back to home</Link>
          <span className="text-stone-700 mx-2">|</span>
          <Link to="/admin/login" className="text-stone-600 hover:text-amber-400 text-xs transition-colors inline-flex items-center gap-1">
            <Shield className="w-3 h-3" /> Admin Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
