import { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import ScentoriaLogo from '../components/ScentoriaLogo';

export default function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) { setError('Full name is required.'); return; }
    setLoading(true);
    setError('');
    const { error: err } = await signUp(email, password, fullName);
    if (err) { setError(err.message); setLoading(false); return; }
    navigate(redirectTo);
  }

  return (
    <div className="min-h-screen bg-nature-bg flex items-center justify-center px-4 pt-16">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <Link to="/" className="inline-flex items-center gap-2.5 justify-center mb-4">
            <ScentoriaLogo className="w-6 h-7 text-nature-olive" />
            <span className="font-serif text-xl tracking-[0.2em] text-nature-dark">SCENTORIA</span>
          </Link>
          <h1 className="font-serif text-2xl text-nature-dark mb-1">Create account</h1>
          <p className="text-nature-muted text-sm">Join us to start shopping</p>
        </div>

        <div className="bg-nature-card border border-nature-border rounded-2xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-nature-dark text-xs tracking-wider mb-1.5">Full Name</label>
              <input required value={fullName} onChange={e => setFullName(e.target.value)}
                className="w-full bg-nature-bg border border-nature-border focus:border-nature-olive/60 rounded-lg px-4 py-2.5 text-nature-dark text-sm outline-none transition-colors placeholder-nature-muted"
                placeholder="Ma Aye Aye" />
            </div>
            <div>
              <label className="block text-nature-dark text-xs tracking-wider mb-1.5">Email</label>
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)}
                className="w-full bg-nature-bg border border-nature-border focus:border-nature-olive/60 rounded-lg px-4 py-2.5 text-nature-dark text-sm outline-none transition-colors placeholder-nature-muted"
                placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-nature-dark text-xs tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <input required type={showPw ? 'text' : 'password'} minLength={6} value={password} onChange={e => setPassword(e.target.value)}
                  className="w-full bg-nature-bg border border-nature-border focus:border-nature-olive/60 rounded-lg px-4 py-2.5 pr-10 text-nature-dark text-sm outline-none transition-colors placeholder-nature-muted"
                  placeholder="Min. 6 characters" />
                <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-nature-muted hover:text-nature-dark transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}

            <button type="submit" disabled={loading}
              className="w-full bg-nature-olive hover:bg-nature-olive-dark disabled:opacity-60 text-white font-medium py-2.5 rounded-xl transition-colors tracking-[0.1em] text-sm mt-1">
              {loading ? 'Creating account...' : 'CREATE ACCOUNT'}
            </button>

            <p className="text-nature-muted text-xs text-center">
              By registering you can checkout securely and track orders.
            </p>
          </form>
        </div>

        <p className="text-center mt-5 text-nature-muted text-sm">
          Already have an account?{' '}
          <Link to={`/login${redirectTo !== '/' ? `?redirect=${redirectTo}` : ''}`} className="text-nature-olive hover:text-nature-olive-dark transition-colors font-medium">
            Sign in
          </Link>
        </p>
        <p className="text-center mt-2">
          <Link to="/" className="text-nature-subtle text-xs hover:text-nature-muted transition-colors">← Back to home</Link>
        </p>
      </div>
    </div>
  );
}
