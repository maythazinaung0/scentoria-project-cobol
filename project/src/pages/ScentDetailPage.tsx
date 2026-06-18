import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Heart, Leaf } from 'lucide-react';
import { supabase, ScentProfile, Product, formatMMK } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export default function ScentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, isAdmin } = useAuth();
  const [scent, setScent] = useState<ScentProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [favId, setFavId] = useState<string | null>(null);
  const [favLoading, setFavLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      supabase.from('scent_profiles').select('*').eq('id', id).maybeSingle(),
      supabase.from('products').select('*').eq('scent_profile_id', id).eq('is_active', true),
    ]).then(([{ data: scData }, { data: prData }]) => {
      setScent(scData);
      setProducts((prData as Product[]) ?? []);
      setLoading(false);
    });
  }, [id]);

  useEffect(() => {
    if (!user || !id || isAdmin) return;
    supabase.from('favourite_scents')
      .select('id').eq('user_id', user.id).eq('scent_profile_id', id).maybeSingle()
      .then(({ data }) => setFavId(data?.id ?? null));
  }, [user, id, isAdmin]);

  async function toggleFavourite() {
    if (!user) return;
    setFavLoading(true);
    if (favId) {
      await supabase.from('favourite_scents').delete().eq('id', favId);
      setFavId(null);
    } else {
      const { data } = await supabase.from('favourite_scents')
        .insert({ user_id: user.id, scent_profile_id: id })
        .select('id').maybeSingle();
      setFavId(data?.id ?? null);
    }
    setFavLoading(false);
  }

  if (loading) return (
    <div className="min-h-screen bg-nature-bg pt-24 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-nature-olive border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!scent) return (
    <div className="min-h-screen bg-nature-bg pt-24 flex items-center justify-center text-nature-muted">
      Scent profile not found.
    </div>
  );

  return (
    <div className="min-h-screen bg-nature-bg text-nature-dark pt-24">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-10">
          <Link to="/scents" className="inline-flex items-center gap-2 text-nature-muted hover:text-nature-olive transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to Scent Profiles
          </Link>

          {user && !isAdmin && (
            <button
              onClick={toggleFavourite}
              disabled={favLoading}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm transition-all ${
                favId
                  ? 'bg-nature-sage/30 border-nature-olive text-nature-olive hover:bg-nature-sage/50'
                  : 'border-nature-border text-nature-muted hover:border-nature-olive/50 hover:text-nature-olive'
              }`}
            >
              <Heart className={`w-4 h-4 ${favId ? 'fill-current' : ''}`} />
              {favId ? 'Saved to Favourites' : 'Save to Favourites'}
            </button>
          )}
          {!user && (
            <Link
              to="/login"
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-nature-border text-nature-subtle hover:text-nature-olive hover:border-nature-olive/50 text-sm transition-all"
            >
              <Heart className="w-4 h-4" /> Save to Favourites
            </Link>
          )}
        </div>

        <div className="bg-nature-card border border-nature-border rounded-3xl p-8 sm:p-12 mb-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 bg-nature-sage/30 rounded-xl flex items-center justify-center">
              <Leaf className="w-7 h-7 text-nature-olive" />
            </div>
            <div>
              <p className="text-nature-olive text-xs tracking-widest uppercase">Fragrance Family</p>
              <h1 className="font-serif text-4xl text-nature-dark">{scent.name}</h1>
            </div>
          </div>
          {scent.description && (
            <p className="text-nature-dark text-lg leading-relaxed mb-6">{scent.description}</p>
          )}
          {scent.history && (
            <div className="border-t border-nature-border pt-6">
              <h3 className="text-nature-olive text-sm tracking-widest uppercase mb-3">History &amp; Origin</h3>
              <p className="text-nature-muted leading-relaxed">{scent.history}</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          {[
            { label: 'Top Notes', notes: scent.top_notes, desc: 'The first impression, lasting 15-30 min' },
            { label: 'Middle Notes', notes: scent.middle_notes, desc: 'The heart of the fragrance, 30-60 min' },
            { label: 'Base Notes', notes: scent.base_notes, desc: 'The lasting impression, hours of wear' },
          ].map(({ label, notes, desc }) => (
            <div key={label} className="bg-nature-card border border-nature-border rounded-2xl p-5">
              <h4 className="text-nature-olive text-xs tracking-widest uppercase mb-1">{label}</h4>
              <p className="text-nature-muted text-xs mb-3">{desc}</p>
              {notes.length === 0 ? (
                <p className="text-nature-subtle text-sm">--</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {notes.map(note => (
                    <span key={note} className="text-xs bg-nature-sage/20 border border-nature-sage/40 text-nature-olive px-2.5 py-1 rounded-full">
                      {note}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div>
          <h2 className="font-serif text-2xl text-nature-dark mb-6">
            Fragrances in this Family
            {products.length > 0 && <span className="text-nature-muted text-base ml-2">({products.length})</span>}
          </h2>
          {products.length === 0 ? (
            <p className="text-nature-muted">No fragrances available in this family yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map(p => (
                <Link
                  key={p.id}
                  to={`/products/${p.id}`}
                  className="group bg-nature-card border border-nature-border hover:border-nature-olive/50 rounded-xl overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <img
                    src={p.image_url ?? 'https://images.pexels.com/photos/3018845/pexels-photo-3018845.jpeg?auto=compress&cs=tinysrgb&w=400'}
                    alt={p.name}
                    className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="p-4">
                    <p className="text-nature-muted text-xs tracking-widest uppercase">{p.brand}</p>
                    <p className="font-serif text-nature-dark text-lg group-hover:text-nature-olive transition-colors">{p.name}</p>
                    <div className="flex gap-3 mt-2">
                      <span className="text-xs text-nature-muted">S: <span className="text-nature-olive">{formatMMK(p.price_small)}</span></span>
                      <span className="text-xs text-nature-muted">R: <span className="text-nature-olive">{formatMMK(p.price_regular)}</span></span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
