import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Wind, Leaf, Flame, Star } from 'lucide-react';
import { supabase, Product, ScentProfile, formatMMK } from '../lib/supabase';
import { useCart } from '../contexts/CartContext';

type HomeProps = { searchQuery: string };

const HERO_IMAGES = [
  'https://images.pexels.com/photos/965989/pexels-photo-965989.jpeg?auto=compress&cs=tinysrgb&w=1400',
  'https://images.pexels.com/photos/1190829/pexels-photo-1190829.jpeg?auto=compress&cs=tinysrgb&w=1400',
];

const SCENT_ICONS: Record<string, React.ElementType> = {
  Floral: Sparkles, Woody: Leaf, Oriental: Flame, Fresh: Wind, Citrus: Star, Aquatic: Wind,
};

export default function HomePage({ searchQuery }: HomeProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [scents, setScents] = useState<ScentProfile[]>([]);
  const [heroIdx, setHeroIdx] = useState(0);
  const { addToCart } = useCart();

  useEffect(() => {
    supabase.from('scent_profiles').select('*').order('name').then(({ data }) => setScents(data ?? []));
    supabase.from('products').select('*, scent_profiles(*)').eq('is_active', true)
      .order('created_at', { ascending: false }).limit(8)
      .then(({ data }) => setProducts((data as Product[]) ?? []));
  }, []);

  const filtered = searchQuery
    ? products.filter(p =>
      p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.scent_profiles?.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : products;

  useEffect(() => {
    const t = setInterval(() => setHeroIdx(i => (i + 1) % HERO_IMAGES.length), 6000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen bg-nature-bg text-nature-dark">
      <section className="max-w-7xl mx-auto px-6 md:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center">


          <div className="relative overflow-hidden rounded-sm shadow-lg">
            <div
              className="w-full aspect-[4/5] bg-cover bg-center transition-all duration-1000"
              style={{ backgroundImage: `url(${HERO_IMAGES[heroIdx]})` }}
            />
          </div>
          <div className="flex flex-col justify-center space-y-8">
            <div>
              <p className="text-[11px] tracking-[0.4em] uppercase text-[var(--color-accent)] mb-5">
                The Art of Fragrance
              </p>
              <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl leading-[1.1] text-[var(--color-text-primary)]">
                Discover Your<br />
                <span className="italic text-[var(--color-accent)] font-normal">Signature</span> Scent
              </h1>
            </div>

            <p className="text-[var(--color-text-body)] text-base leading-relaxed max-w-md">
              Premium inspired fragrances curated for the discerning nose. Natural, long-lasting, and fairly priced.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/scents"
                className="inline-flex items-center gap-2 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white px-8 py-3 transition-colors tracking-widest uppercase text-xs"
              >
                Explore Scents <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 border border-[var(--color-border)] hover:border-[var(--color-accent)] text-[var(--color-text-primary)] hover:text-[var(--color-accent)] px-8 py-3 transition-colors tracking-widest uppercase text-xs"
              >
                Shop All
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-nature-olive text-[11px] tracking-[0.3em] uppercase mb-2">Fragrance Families</p>
          <h2 className="font-serif text-3xl text-nature-dark">Explore Scent Profiles</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {scents.slice(0, 6).map(scent => {
            const Icon = SCENT_ICONS[scent.name] ?? Sparkles;
            return (
              <Link key={scent.id} to={`/scents/${scent.id}`}
                className="group bg-nature-card border border-nature-border hover:border-nature-olive/50 rounded-xl p-5 text-center transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                <div className="w-10 h-10 bg-nature-sage/30 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-nature-sage/50 transition-colors">
                  <Icon className="w-4 h-4 text-nature-olive" />
                </div>
                <p className="text-nature-dark text-sm font-medium">{scent.name}</p>
                <p className="text-nature-muted text-xs mt-1 leading-tight line-clamp-2">{scent.description}</p>
              </Link>
            );
          })}
        </div>
        <div className="text-center mt-7">
          <Link to="/scents" className="text-nature-olive hover:text-nature-olive-dark text-xs tracking-[0.2em] uppercase transition-colors inline-flex items-center gap-1.5">
            VIEW ALL PROFILES <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4">
        <div className="border-t border-nature-border" />
      </div>

      <section className="py-20 px-6 max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12">
          <p className="text-[var(--color-accent)] text-[11px] tracking-[0.3em] uppercase mb-2">
            {searchQuery ? `Search: "${searchQuery}"` : 'New Arrivals'}
          </p>
          <h2 className="font-serif text-3xl text-[var(--color-text-primary)]">
            {searchQuery ? 'Fragrances Found' : 'Featured Fragrances'}
          </h2>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-[var(--color-text-muted)]">No fragrances found.</div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {filtered.map((product) => (
              <div
                key={product.id}
                className="relative aspect-[3/4] overflow-hidden bg-[var(--color-bg-muted)] group cursor-pointer border border-[var(--color-border-subtle)]"
              >

                <img
                  src={product.image_url || 'https://via.placeholder.com/300x400?text=No+Image'}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"

                  onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/300x400?text=Error'; }}
                />


                <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black/70 via-black/30 to-transparent transition-transform duration-500 group-hover:-translate-y-20">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-white/80 font-medium mb-1">
                    {product.brand || 'Scentoria'}
                  </p>
                  <h3 className="font-serif text-lg text-white">{product.name}</h3>

                  <p className="text-xs text-white/70 mt-1">{product.category}</p>
                </div>


                <div className="absolute bottom-0 left-0 w-full p-6 bg-[var(--color-bg-base)] translate-y-full transition-transform duration-500 group-hover:translate-y-0">
                  <h3 className="font-serif text-lg text-[var(--color-text-primary)] mb-1">{product.name}</h3>
                  <p className="text-xs text-[var(--color-text-muted)] mb-3">{product.category}</p>
                  <p className="text-sm font-medium text-[var(--color-text-primary)] mb-4">From {product.price}</p>

                  <Link
                    to={`/products/${product.id}`}
                    className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] hover:text-[var(--color-accent)] transition-colors"
                  >
                    Explore →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer Link */}
        {!searchQuery && (
          <div className="text-center mt-12">
            <Link
              to="/products"
              className="text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] text-xs tracking-[0.2em] uppercase transition-colors inline-flex items-center gap-1.5"
            >
              VIEW ALL FRAGRANCES <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        )}
      </section>

      <section className="relative overflow-hidden">
        <img src="https://images.pexels.com/photos/1557652/pexels-photo-1557652.jpeg?auto=compress&cs=tinysrgb&w=1400"
          alt="Perfume collection" className="w-full h-72 object-cover object-center" />
        <div className="absolute inset-0 bg-nature-bg/80 flex flex-col items-center justify-center text-center px-4">
          <p className="text-nature-sage text-[11px] tracking-[0.3em] uppercase mb-3">Two sizes available</p>
          <h3 className="font-serif text-3xl text-nature-dark mb-3">Small &amp; Regular</h3>
          <p className="text-nature-muted max-w-md text-sm">Travel light or indulge fully — choose the size that fits your lifestyle.</p>
        </div>
      </section>
    </div>
  );
}

function ProductCard({ product, onAdd }: {
  product: Product;
  onAdd: (id: string, size: 'small' | 'regular') => Promise<void>;
}) {
  const [selectedSize, setSelectedSize] = useState<'small' | 'regular'>('regular');
  const [adding, setAdding] = useState(false);

  async function handleAdd() {
    setAdding(true);
    await onAdd(product.id, selectedSize);
    setAdding(false);
  }

  const price = selectedSize === 'small' ? product.price_small : product.price_regular;

  return (
    <div className="group bg-nature-card border border-nature-border hover:border-nature-olive/40 rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/products/${product.id}`} className="block relative overflow-hidden">
        <img src={product.image_url ?? 'https://images.pexels.com/photos/3018845/pexels-photo-3018845.jpeg?auto=compress&cs=tinysrgb&w=600'}
          alt={product.name}
          className="w-full h-52 object-cover transition-transform duration-500 group-hover:scale-105" />
        {product.scent_profiles && (
          <span className="absolute top-3 left-3 bg-nature-card/90 text-nature-olive text-[10px] px-2 py-0.5 rounded tracking-wider">
            {product.scent_profiles.name}
          </span>
        )}
      </Link>
      <div className="p-4">
        <p className="text-nature-muted text-[10px] tracking-[0.2em] uppercase">{product.brand}</p>
        <Link to={`/products/${product.id}`} className="block font-serif text-nature-dark text-lg mt-0.5 hover:text-nature-olive transition-colors leading-tight">
          {product.name}
        </Link>
        <div className="flex gap-2 mt-3">
          {(['small', 'regular'] as const).map(s => (
            <button key={s} onClick={() => setSelectedSize(s)}
              className={`text-[11px] px-3 py-1 rounded border transition-colors capitalize ${selectedSize === s
                ? 'border-nature-olive bg-nature-olive/20 text-nature-olive'
                : 'border-nature-border text-nature-muted hover:border-nature-tan'
                }`}>
              {s}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between mt-4">
          <p className="text-nature-olive font-semibold">{formatMMK(price)}</p>
          <button onClick={handleAdd} disabled={adding}
            className="text-[11px] bg-nature-olive hover:bg-nature-olive-dark disabled:opacity-50 text-white font-medium px-3 py-1.5 rounded transition-colors tracking-wider">
            {adding ? '...' : 'ADD'}
          </button>
        </div>
      </div>
    </div>
  );
}
