import { useEffect, useState } from 'react';
import { Plus, Trash2, X, Search, Edit2, ToggleLeft, ToggleRight, Package } from 'lucide-react';
import { supabase, Product, ScentProfile, formatMMK } from '../../lib/supabase';
import AdminLayout from './AdminLayout';

const EMPTY_FORM = {
  name: '', brand: '', scent_profile_id: '', description: '',
  image_url: '', cost_price: '', price_small: '', price_regular: '',
  stock_small: '', stock_regular: '',
};

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [scents, setScents] = useState<ScentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Product | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterBrand, setFilterBrand] = useState('');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  async function load() {
    const [{ data: prods }, { data: sc }] = await Promise.all([
      supabase.from('products').select('*, scent_profiles(*)').order('brand').order('name'),
      supabase.from('scent_profiles').select('*').order('name'),
    ]);
    setProducts((prods as Product[]) ?? []);
    setScents(sc ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function update(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
  }

  function openAdd() {
    setEditTarget(null);
    setForm({ ...EMPTY_FORM });
    setFormError('');
    setShowForm(true);
  }

  function openEdit(p: Product) {
    setEditTarget(p);
    setForm({
      name: p.name,
      brand: p.brand,
      scent_profile_id: p.scent_profile_id ?? '',
      description: p.description ?? '',
      image_url: p.image_url ?? '',
      cost_price: String(p.cost_price ?? 0),
      price_small: String(p.price_small),
      price_regular: String(p.price_regular),
      stock_small: String(p.stock_small),
      stock_regular: String(p.stock_regular),
    });
    setFormError('');
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    const payload = {
      name: form.name,
      brand: form.brand,
      scent_profile_id: form.scent_profile_id || null,
      description: form.description || null,
      image_url: form.image_url || null,
      cost_price: parseInt(form.cost_price) || 0,
      price_small: parseInt(form.price_small) || 0,
      price_regular: parseInt(form.price_regular) || 0,
      stock_small: parseInt(form.stock_small) || 0,
      stock_regular: parseInt(form.stock_regular) || 0,
    };

    let error;
    if (editTarget) {
      ({ error } = await supabase.from('products').update(payload).eq('id', editTarget.id));
    } else {
      ({ error } = await supabase.from('products').insert(payload));
    }

    if (error) { setFormError(error.message); setSaving(false); return; }
    setShowForm(false);
    setEditTarget(null);
    await load();
    setSaving(false);
  }

  async function handleToggleActive(p: Product) {
    await supabase.from('products').update({ is_active: !p.is_active }).eq('id', p.id);
    setProducts(prev => prev.map(pr => pr.id === p.id ? { ...pr, is_active: !pr.is_active } : pr));
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this product permanently?')) return;
    setDeleting(id);
    await supabase.from('products').delete().eq('id', id);
    setProducts(prev => prev.filter(p => p.id !== id));
    setDeleting(null);
  }

  const brands = [...new Set(products.map(p => p.brand))].sort();

  const filtered = products.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
    const matchBrand = !filterBrand || p.brand === filterBrand;
    return matchSearch && matchBrand;
  });

  return (
    <AdminLayout>
      <div className="text-nature-dark space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-nature-dark">Products</h1>
            <p className="text-nature-muted text-sm mt-0.5">{products.length} fragrances in catalogue</p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 bg-nature-olive hover:bg-nature-olive-dark text-white font-semibold px-4 py-2.5 rounded-xl text-sm tracking-wider transition-colors"
          >
            <Plus className="w-4 h-4" /> ADD PRODUCT
          </button>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-nature-muted" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-nature-card border border-nature-border focus:border-nature-olive/50 rounded-xl pl-9 pr-4 py-2 text-nature-dark text-sm outline-none transition-colors w-56"
            />
          </div>
          <select
            value={filterBrand}
            onChange={e => setFilterBrand(e.target.value)}
            className="bg-nature-card border border-nature-border focus:border-nature-olive/50 rounded-xl px-4 py-2 text-nature-dark text-sm outline-none transition-colors"
          >
            <option value="">All Brands</option>
            {brands.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-nature-dark/85 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
            <div className="bg-nature-card border border-nature-border rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-serif text-xl text-nature-dark">{editTarget ? 'Edit Product' : 'Add New Product'}</h2>
                <button onClick={() => setShowForm(false)} className="text-nature-muted hover:text-nature-dark transition-colors p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="block text-nature-muted text-xs tracking-wider mb-1">Product Name *</label>
                    <input required value={form.name} onChange={e => update('name', e.target.value)}
                      placeholder="e.g. Bleu de Chanel"
                      className="w-full bg-nature-bg border border-nature-border focus:border-nature-olive/50 rounded-lg px-3 py-2 text-nature-dark text-sm outline-none transition-colors" />
                  </div>
                  <div>
                    <label className="block text-nature-muted text-xs tracking-wider mb-1">Brand *</label>
                    <input required value={form.brand} onChange={e => update('brand', e.target.value)}
                      placeholder="e.g. Chanel"
                      className="w-full bg-nature-bg border border-nature-border focus:border-nature-olive/50 rounded-lg px-3 py-2 text-nature-dark text-sm outline-none transition-colors" />
                  </div>
                  <div>
                    <label className="block text-nature-muted text-xs tracking-wider mb-1">Scent Profile</label>
                    <select value={form.scent_profile_id} onChange={e => update('scent_profile_id', e.target.value)}
                      className="w-full bg-nature-bg border border-nature-border focus:border-nature-olive/50 rounded-lg px-3 py-2 text-nature-dark text-sm outline-none transition-colors">
                      <option value="">— None —</option>
                      {scents.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-nature-muted text-xs tracking-wider mb-1">Image URL</label>
                  <input value={form.image_url} onChange={e => update('image_url', e.target.value)}
                    placeholder="https://images.pexels.com/..."
                    className="w-full bg-nature-bg border border-nature-border focus:border-nature-olive/50 rounded-lg px-3 py-2 text-nature-dark text-sm outline-none transition-colors" />
                </div>

                <div>
                  <label className="block text-nature-muted text-xs tracking-wider mb-1">Description</label>
                  <textarea rows={2} value={form.description} onChange={e => update('description', e.target.value)}
                    className="w-full bg-nature-bg border border-nature-border focus:border-nature-olive/50 rounded-lg px-3 py-2 text-nature-dark text-sm outline-none transition-colors resize-none" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { field: 'cost_price', label: 'Cost Price (MMK) *' },
                    { field: 'price_small', label: 'Price Small (MMK) *' },
                    { field: 'price_regular', label: 'Price Regular (MMK) *' },
                    { field: 'stock_small', label: 'Stock (Small)' },
                    { field: 'stock_regular', label: 'Stock (Regular)' },
                  ].map(({ field, label }) => (
                    <div key={field}>
                      <label className="block text-nature-muted text-xs tracking-wider mb-1">{label}</label>
                      <input type="number" min="0" required={label.includes('*')}
                        value={(form as any)[field]} onChange={e => update(field, e.target.value)}
                        className="w-full bg-nature-bg border border-nature-border focus:border-nature-olive/50 rounded-lg px-3 py-2 text-nature-dark text-sm outline-none transition-colors" />
                    </div>
                  ))}
                </div>

                {formError && <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded px-3 py-2">{formError}</p>}

                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={() => setShowForm(false)}
                    className="flex-1 border border-nature-border text-nature-muted hover:text-nature-dark py-2.5 rounded-xl text-sm transition-colors">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    className="flex-1 bg-nature-olive hover:bg-nature-olive-dark disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm tracking-wider transition-colors">
                    {saving ? 'SAVING...' : editTarget ? 'SAVE CHANGES' : 'ADD PRODUCT'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="bg-nature-card rounded-xl h-16 animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-nature-muted">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>{search || filterBrand ? 'No products match your search.' : 'No products yet. Add your first product!'}</p>
          </div>
        ) : (
          <div className="bg-nature-card border border-nature-border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-nature-border">
                  <th className="text-left text-nature-muted text-xs tracking-wider px-5 py-4">PRODUCT</th>
                  <th className="text-left text-nature-muted text-xs tracking-wider px-5 py-4 hidden lg:table-cell">SCENT</th>
                  <th className="text-right text-nature-muted text-xs tracking-wider px-5 py-4">SMALL</th>
                  <th className="text-right text-nature-muted text-xs tracking-wider px-5 py-4">REGULAR</th>
                  <th className="text-center text-nature-muted text-xs tracking-wider px-5 py-4 hidden sm:table-cell">STOCK</th>
                  <th className="text-center text-nature-muted text-xs tracking-wider px-5 py-4">STATUS</th>
                  <th className="px-5 py-4 w-20" />
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => {
                  const costPrice = p.cost_price ?? 0;
                  const marginSmall = p.price_small - costPrice;
                  const marginRegular = p.price_regular - costPrice;
                  const marginSmallPct = costPrice > 0 ? ((marginSmall / costPrice) * 100).toFixed(1) : '0';
                  const marginRegularPct = costPrice > 0 ? ((marginRegular / costPrice) * 100).toFixed(1) : '0';
                  const isExpanded = expandedRow === p.id;

                  return (
                    <>
                      <tr
                        key={p.id}
                        onClick={() => setExpandedRow(isExpanded ? null : p.id)}
                        className={`border-b border-nature-sand/30 last:border-0 transition-colors hover:bg-nature-sage/10 cursor-pointer ${!p.is_active ? 'opacity-50' : ''}`}
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.image_url ?? 'https://images.pexels.com/photos/3018845/pexels-photo-3018845.jpeg?auto=compress&cs=tinysrgb&w=80'}
                              alt={p.name}
                              className="w-11 h-11 rounded-xl object-cover flex-shrink-0 border border-nature-border"
                            />
                            <div className="min-w-0">
                              <p className="text-nature-dark font-medium truncate">{p.name}</p>
                              <p className="text-nature-muted text-xs">{p.brand}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-nature-muted text-xs hidden lg:table-cell">
                          {p.scent_profiles?.name ? (
                            <span className="bg-nature-sage/30 text-nature-olive px-2 py-0.5 rounded-full">{p.scent_profiles.name}</span>
                          ) : '—'}
                        </td>
                        <td className="px-5 py-3 text-nature-olive text-right font-medium">{formatMMK(p.price_small)}</td>
                        <td className="px-5 py-3 text-nature-olive text-right font-medium">{formatMMK(p.price_regular)}</td>
                        <td className="px-5 py-3 text-center hidden sm:table-cell">
                          <span className="text-nature-muted text-xs">{p.stock_small}S / {p.stock_regular}R</span>
                        </td>
                        <td className="px-5 py-3 text-center">
                          <button
                            onClick={(e) => { e.stopPropagation(); handleToggleActive(p); }}
                            className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full transition-colors ${
                              p.is_active
                                ? 'bg-nature-sage/30 text-nature-olive hover:bg-nature-sage/50'
                                : 'bg-nature-sand text-nature-muted hover:bg-nature-tan/30'
                            }`}
                          >
                            {p.is_active
                              ? <><ToggleRight className="w-3 h-3" /> Active</>
                              : <><ToggleLeft className="w-3 h-3" /> Hidden</>
                            }
                          </button>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={(e) => { e.stopPropagation(); openEdit(p); }}
                              className="text-nature-muted hover:text-nature-olive transition-colors p-1"
                              title="Edit"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDelete(p.id); }}
                              disabled={deleting === p.id}
                              className="text-nature-subtle hover:text-red-500 transition-colors disabled:opacity-40 p-1"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr key={`${p.id}-breakdown`} className="bg-nature-bg/50">
                          <td colSpan={7} className="px-5 py-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="bg-nature-card border border-nature-border rounded-xl p-4">
                                <h4 className="text-nature-olive text-xs tracking-wider mb-3">REGULAR SIZE</h4>
                                <div className="space-y-2">
                                  <div className="flex justify-between text-sm">
                                    <span className="text-nature-muted">Cost Price</span>
                                    <span className="text-nature-dark">{formatMMK(costPrice)}</span>
                                  </div>
                                  <div className="flex justify-between text-sm">
                                    <span className="text-nature-muted">Sale Price</span>
                                    <span className="text-nature-olive">{formatMMK(p.price_regular)}</span>
                                  </div>
                                  <div className="flex justify-between text-sm pt-2 border-t border-nature-border/50">
                                    <span className="text-nature-muted">Profit Margin</span>
                                    <div className="flex items-center gap-2">
                                      <span className={marginRegular >= 0 ? 'text-nature-olive' : 'text-red-600'}>
                                        {formatMMK(marginRegular)}
                                      </span>
                                      <span className={`text-xs px-2 py-0.5 rounded-full ${marginRegular >= 0 ? 'bg-nature-sage/30 text-nature-olive' : 'bg-red-100 text-red-700'}`}>
                                        {marginRegularPct}%
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="bg-nature-card border border-nature-border rounded-xl p-4">
                                <h4 className="text-nature-olive text-xs tracking-wider mb-3">SMALL SIZE</h4>
                                <div className="space-y-2">
                                  <div className="flex justify-between text-sm">
                                    <span className="text-nature-muted">Cost Price</span>
                                    <span className="text-nature-dark">{formatMMK(costPrice)}</span>
                                  </div>
                                  <div className="flex justify-between text-sm">
                                    <span className="text-nature-muted">Sale Price</span>
                                    <span className="text-nature-olive">{formatMMK(p.price_small)}</span>
                                  </div>
                                  <div className="flex justify-between text-sm pt-2 border-t border-nature-border/50">
                                    <span className="text-nature-muted">Profit Margin</span>
                                    <div className="flex items-center gap-2">
                                      <span className={marginSmall >= 0 ? 'text-nature-olive' : 'text-red-600'}>
                                        {formatMMK(marginSmall)}
                                      </span>
                                      <span className={`text-xs px-2 py-0.5 rounded-full ${marginSmall >= 0 ? 'bg-nature-sage/30 text-nature-olive' : 'bg-red-100 text-red-700'}`}>
                                        {marginSmallPct}%
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <p className="text-nature-muted text-xs mt-3">Click row to collapse</p>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
            <div className="px-5 py-3 border-t border-nature-border text-nature-muted text-xs">
              Showing {filtered.length} of {products.length} products
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
