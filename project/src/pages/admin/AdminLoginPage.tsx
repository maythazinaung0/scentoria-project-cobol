import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Shield, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import ScentoriaLogo from '../../components/ScentoriaLogo';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const { signIn, isAdmin, adminLoading, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!signingIn) return;
    if (authLoading || adminLoading) return;
    if (user && isAdmin) {
      navigate('/admin');
    } else if (user && !isAdmin) {
      setError('Access denied. This account does not have admin privileges.');
      setLoading(false);
      setSigningIn(false);
    }
  }, [signingIn, authLoading, adminLoading, user, isAdmin]);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error: err } = await signIn(email, password);
    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }
    setSigningIn(true);
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-nature-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-nature-olive border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-nature-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 bg-nature-sage/30">
            <Shield className="w-8 h-8 text-nature-olive" />
          </div>
          <div className="flex items-center justify-center gap-2.5 mb-2">
            <ScentoriaLogo className="w-5 h-6 text-nature-olive" />
            <span className="font-serif text-xl tracking-widest text-nature-dark">SCENTORIA</span>
          </div>
          <p className="text-nature-muted text-sm">Admin Portal</p>
        </div>

        <div className="bg-nature-card border border-nature-border rounded-2xl p-6">
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-nature-muted text-xs tracking-wider mb-1.5">Admin Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-nature-bg border border-nature-border focus:border-nature-olive/50 rounded-lg px-4 py-3 text-nature-dark text-sm outline-none transition-colors"
                placeholder="admin@scentoria.com"
              />
            </div>
            <div>
              <label className="block text-nature-muted text-xs tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <input
                  required
                  type={showPw ? 'text' : 'password'}
                  minLength={6}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-nature-bg border border-nature-border focus:border-nature-olive/50 rounded-lg px-4 py-3 pr-10 text-nature-dark text-sm outline-none transition-colors"
                  placeholder="Min. 6 characters"
                />
                <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-nature-muted hover:text-nature-olive transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2 leading-relaxed">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading || signingIn}
              className="w-full bg-nature-olive hover:bg-nature-olive-dark text-white font-semibold py-3 rounded-xl transition-colors tracking-widest text-sm disabled:opacity-60"
            >
              {loading || signingIn ? 'PLEASE WAIT...' : 'SIGN IN'}
            </button>
          </form>
        </div>

        <p className="text-center mt-4">
          <Link to="/" className="text-nature-muted hover:text-nature-olive text-xs transition-colors inline-flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" /> Back to store
          </Link>
        </p>
      </div>
    </div>
  );
}
