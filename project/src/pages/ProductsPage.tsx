import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { supabase, Product, formatMMK } from '../lib/supabase';
import { useCart } from '../contexts/CartContext';

type Props = { searchQuery: string };

export default function ProductsPage({ searchQuery }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('products').select('*, scent_profiles(*)').eq('is_active', true).order('brand')
      .then(({ data }) => {
        const all = (data as Product[]) ?? [];
        setProducts(all);
        setBrands([...new Set(all.map(p => p.brand))].sort());
        setLoading(false);
      });
  }, []);

  const filtered = products.filter(p => {
    const matchesBrand = !selectedBrand || p.brand === selectedBrand;
    const q = (searchQuery ?? '').toLowerCase();
    const matchesSearch = !q || p.brand.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.scent_profiles?.name.toLowerCase().includes(q);
    return matchesBrand && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[var(--color-bg-base)] text-[var(--color-text-primary)] pt-24">
      <div className="py-14 px-4 text-center border-b border-[var(--color-border)]">
        <p className="text-[var(--color-accent)] text-[11px] tracking-[0.3em] uppercase mb-2">Our Collection</p>
        <h1 className="font-serif text-4xl text-[var(--color-text-primary)]">All Fragrances</h1>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-24">
        {/* Brand Filters */}
        <div className="flex flex-wrap gap-2 py-7 border-b border-[var(--color-border)] mb-8">
          <button onClick={() => setSelectedBrand('')}
            className={`text-[11px] px-4 py-1.5 rounded border transition-colors tracking-wider ${
              !selectedBrand ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-white' : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)]'
            }`}>
            ALL
          </button>
          {brands.map(b => (
            <button key={b} onClick={() => setSelectedBrand(b)}
              className={`text-[11px] px-4 py-1.5 rounded border transition-colors tracking-wider ${
                selectedBrand === b ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-white' : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)]'
              }`}>
              {b.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Product Section */}
        <section className="py-12">
          <div className="text-center mb-12">
            <p className="text-[var(--color-accent)] text-[11px] tracking-[0.3em] uppercase mb-2">
              {searchQuery ? `Search: "${searchQuery}"` : 'Curated Selection'}
            </p>
            <h2 className="font-serif text-3xl text-[var(--color-text-primary)]">
              {searchQuery ? 'Fragrances Found' : 'Featured Fragrances'}
            </h2>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[3/4] bg-[var(--color-bg-muted)] animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-[var(--color-text-muted)]">No fragrances found.</div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {filtered.map((product) => (
                <div key={product.id} className="relative aspect-[3/4] overflow-hidden bg-[var(--color-bg-muted)] group cursor-pointer border border-[var(--color-border-subtle)]">
                  <img
                    src={product.image_url || 'https://via.placeholder.com/300x400?text=No+Image'}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/300x400?text=Error'; }}
                  />

                  {/* Default State */}
                  <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black/70 via-black/30 to-transparent transition-transform duration-500 group-hover:-translate-y-20">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-white/80 font-medium mb-1">{product.brand || 'Scentoria'}</p>
                    <h3 className="font-serif text-lg text-white">{product.name}</h3>
                    <p className="text-xs text-white/70 mt-1">{product.scent_profiles?.name}</p>
                  </div>

                  {/* Hover State */}
                  <div className="absolute bottom-0 left-0 w-full p-6 bg-[var(--color-bg-base)] translate-y-full transition-transform duration-500 group-hover:translate-y-0">
                    <h3 className="font-serif text-lg text-[var(--color-text-primary)] mb-1">{product.name}</h3>
                    <p className="text-xs text-[var(--color-text-muted)] mb-3">{product.scent_profiles?.name}</p>
                    <p className="text-sm font-medium text-[var(--color-text-primary)] mb-4">{formatMMK(product.price_regular)}</p>
                    <Link to={`/products/${product.id}`} className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] hover:text-[var(--color-accent)] transition-colors">
                      Explore →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}