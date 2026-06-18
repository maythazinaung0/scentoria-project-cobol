import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, CheckCircle } from 'lucide-react';
import { supabase, Product, formatMMK } from '../lib/supabase';
import { useCart } from '../contexts/CartContext';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [size, setSize] = useState<'small' | 'regular'>('regular');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    if (!id) return;
    supabase.from('products').select('*, scent_profiles(*)').eq('id', id).maybeSingle()
      .then(({ data }) => { setProduct(data as Product); setLoading(false); });
  }, [id]);

  async function handleAdd() {
    if (!product) return;
    for (let i = 0; i < qty; i++) {
      await addToCart(product.id, size);
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  if (loading) return (
    <div className="min-h-screen bg-nature-bg pt-24 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-nature-olive border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!product) return (
    <div className="min-h-screen bg-nature-bg pt-24 flex items-center justify-center text-nature-muted">
      Product not found.
    </div>
  );

  const price = size === 'small' ? product.price_small : product.price_regular;

  return (
    <div className="min-h-screen bg-nature-bg text-nature-dark pt-24">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <Link to="/products" className="inline-flex items-center gap-2 text-nature-muted hover:text-nature-olive transition-colors text-sm mb-10">
          <ArrowLeft className="w-4 h-4" /> Back to Fragrances
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="relative rounded-3xl overflow-hidden bg-nature-card border border-nature-border">
            <img
              src={product.image_url ?? 'https://images.pexels.com/photos/3018845/pexels-photo-3018845.jpeg?auto=compress&cs=tinysrgb&w=800'}
              alt={product.name}
              className="w-full h-[480px] object-cover"
            />
            {product.scent_profiles && (
              <div className="absolute bottom-4 left-4 bg-nature-bg/95 backdrop-blur border border-nature-border rounded-xl px-4 py-2">
                <p className="text-nature-olive text-xs tracking-widest">{product.scent_profiles.name} Family</p>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center">
            <p className="text-nature-olive text-xs tracking-[0.4em] uppercase mb-2">{product.brand}</p>
            <h1 className="font-serif text-4xl text-nature-dark mb-4">{product.name}</h1>
            {product.description && (
              <p className="text-nature-muted leading-relaxed mb-6">{product.description}</p>
            )}

            {product.scent_profiles && (
              <div className="bg-nature-card border border-nature-border rounded-2xl p-5 mb-6">
                <h3 className="text-nature-olive text-xs tracking-widest uppercase mb-4">Fragrance Notes</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Top', notes: product.scent_profiles.top_notes },
                    { label: 'Heart', notes: product.scent_profiles.middle_notes },
                    { label: 'Base', notes: product.scent_profiles.base_notes },
                  ].map(({ label, notes }) => notes.length > 0 && (
                    <div key={label} className="flex items-start gap-3">
                      <span className="text-xs text-nature-muted w-10 pt-0.5">{label}</span>
                      <div className="flex flex-wrap gap-1.5">
                        {notes.map(n => (
                          <span key={n} className="text-xs bg-nature-sage/20 text-nature-olive px-2.5 py-0.5 rounded-full border border-nature-sage/30">{n}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <Link to={`/scents/${product.scent_profile_id}`} className="text-nature-olive hover:text-nature-olive-dark text-xs mt-4 inline-block tracking-wider transition-colors">
                  Learn about {product.scent_profiles.name} fragrance
                </Link>
              </div>
            )}

            <div className="mb-5">
              <p className="text-nature-muted text-xs tracking-widest uppercase mb-2">Size</p>
              <div className="flex gap-3">
                {(['small', 'regular'] as const).map(s => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`px-6 py-2.5 rounded-xl border text-sm capitalize transition-all ${
                      size === s
                        ? 'border-nature-olive bg-nature-sage/30 text-nature-olive font-medium'
                        : 'border-nature-border text-nature-muted hover:border-nature-tan'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <p className="text-nature-muted text-xs tracking-widest uppercase mb-2">Quantity</p>
              <div className="flex items-center gap-3">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-8 h-8 rounded-lg border border-nature-border text-nature-dark hover:border-nature-olive transition-colors flex items-center justify-center">&minus;</button>
                <span className="text-nature-dark font-medium w-6 text-center">{qty}</span>
                <button onClick={() => setQty(q => q + 1)} className="w-8 h-8 rounded-lg border border-nature-border text-nature-dark hover:border-nature-olive transition-colors flex items-center justify-center">+</button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <p className="font-serif text-3xl text-nature-olive">{formatMMK(price * qty)}</p>
              <button
                onClick={handleAdd}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm tracking-wider transition-all ${
                  added
                    ? 'bg-nature-sage text-nature-dark'
                    : 'bg-nature-olive hover:bg-nature-olive-dark text-white'
                }`}
              >
                {added ? <><CheckCircle className="w-4 h-4" /> ADDED TO CART</> : <><ShoppingCart className="w-4 h-4" /> ADD TO CART</>}
              </button>
            </div>
            <p className="text-nature-muted text-xs mt-3">
              Cart items are saved automatically. Sign in at checkout to place your order.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
