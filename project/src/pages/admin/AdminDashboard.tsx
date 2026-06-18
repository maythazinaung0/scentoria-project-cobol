import { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, CartesianGrid, PieChart, Pie,
} from 'recharts';
import { Package, ShoppingBag, DollarSign, Clock, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { supabase, formatMMK } from '../../lib/supabase';
import AdminLayout from './AdminLayout';

type Order = { id: string; total_amount: number; status: string; created_at: string; customer_name: string };

const STATUS_COLORS: Record<string, string> = {
  pending:    '#F5CE1E',
  processing: '#1CACD8',
  completed:  '#A8D435',
  cancelled:  '#F86C1A',
};

function AreaTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-nature-border rounded-xl px-3 py-2 text-xs shadow-lg">
      <p className="text-nature-muted mb-1">{label}</p>
      <p className="font-semibold" style={{ color: '#016BA7' }}>{formatMMK(payload[0].value)}</p>
    </div>
  );
}

function PieTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-nature-card border border-nature-border rounded-xl px-3 py-2 text-xs">
      <p className="text-nature-dark capitalize">{payload[0].name}</p>
      <p className="text-nature-olive font-semibold">{payload[0].value} orders</p>
    </div>
  );
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [productCount, setProductCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from('products').select('id', { count: 'exact', head: true }),
      supabase.from('orders').select('id, total_amount, status, created_at, customer_name').order('created_at', { ascending: false }),
    ]).then(([{ count }, { data }]) => {
      setProductCount(count ?? 0);
      setOrders((data as Order[]) ?? []);
      setLoading(false);
    });
  }, []);

  const completedOrders = orders.filter(o => o.status === 'completed');
  const pendingOrders = orders.filter(o => o.status === 'pending');
  const totalRevenue = completedOrders.reduce((s, o) => s + o.total_amount, 0);
  const todayRevenue = completedOrders.filter(o => {
    const d = new Date(o.created_at);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }).reduce((s, o) => s + o.total_amount, 0);

  const trendData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const short = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayOrders = orders.filter(o => {
      const od = new Date(o.created_at);
      return od.toDateString() === d.toDateString() && o.status !== 'cancelled';
    });
    return { label, short, revenue: dayOrders.reduce((s, o) => s + o.total_amount, 0), count: dayOrders.length };
  });

  const statusData = ['pending', 'processing', 'completed', 'cancelled'].map(s => ({
    name: s,
    value: orders.filter(o => o.status === s).length,
    fill: STATUS_COLORS[s],
  })).filter(s => s.value > 0);

  const recentOrders = orders.slice(0, 6);

  return (
    <AdminLayout>
      <div className="text-nature-dark space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-3xl text-nature-dark">Dashboard</h1>
            <p className="text-nature-muted text-sm mt-0.5">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 text-nature-muted hover:text-nature-olive text-xs transition-colors border border-nature-border hover:border-nature-olive/50 px-3 py-1.5 rounded-lg"
          >
            <RefreshCw className="w-3 h-3" /> Refresh
          </button>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            {
              label: 'Total Revenue',
              value: loading ? '—' : formatMMK(totalRevenue),
              sub: `Today: ${formatMMK(todayRevenue)}`,
              icon: DollarSign,
              accent: '#016BA7',
              accentBg: '#EBF5FB',
              accentBorder: '#BFD9EC',
            },
            {
              label: 'Total Orders',
              value: loading ? '—' : orders.length,
              sub: `${completedOrders.length} completed`,
              icon: ShoppingBag,
              accent: '#009996',
              accentBg: '#E6F5F5',
              accentBorder: '#B2DEDE',
            },
            {
              label: 'Pending Orders',
              value: loading ? '—' : pendingOrders.length,
              sub: 'Awaiting action',
              icon: Clock,
              accent: '#E8A800',
              accentBg: '#FEF9E7',
              accentBorder: '#F5DC8A',
            },
            {
              label: 'Active Products',
              value: loading ? '—' : productCount,
              sub: 'In catalogue',
              icon: Package,
              accent: '#F86C1A',
              accentBg: '#FEF0E8',
              accentBorder: '#FAC8A3',
            },
          ].map(({ label, value, sub, icon: Icon, accent, accentBg, accentBorder }) => (
            <div key={label} className="bg-white rounded-2xl p-5" style={{ border: `1px solid ${accentBorder}` }}>
              <div className="flex items-start justify-between mb-4">
                <p className="text-nature-muted text-xs tracking-wider uppercase leading-tight">{label}</p>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: accentBg }}>
                  <Icon className="w-4 h-4" style={{ color: accent }} />
                </div>
              </div>
              <p className="font-serif text-2xl mb-1" style={{ color: accent }}>{value}</p>
              <p className="text-nature-muted text-xs">{sub}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-white border border-nature-border rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-3 h-3 rounded-full" style={{ background: '#016BA7' }} />
                  <h2 className="text-sm font-semibold tracking-widest uppercase" style={{ color: '#016BA7' }}>Revenue Trend</h2>
                </div>
                <p className="text-nature-muted text-xs">Last 7 days (non-cancelled orders)</p>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-0.5 rounded" style={{ background: '#016BA7' }} />
                <span className="text-nature-muted text-xs">Revenue</span>
              </div>
            </div>
            {loading ? (
              <div className="h-48 bg-nature-sage/20 rounded-xl animate-pulse" />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={trendData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1CACD8" stopOpacity={0.40} />
                      <stop offset="95%" stopColor="#1CACD8" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0D8CC" vertical={false} />
                  <XAxis dataKey="short" tick={{ fill: '#6B7565', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`} tick={{ fill: '#6B7565', fontSize: 10 }} axisLine={false} tickLine={false} width={35} />
                  <Tooltip content={<AreaTooltip />} cursor={{ stroke: '#1CACD830', strokeWidth: 2 }} />
                  <Area type="monotone" dataKey="revenue" stroke="#016BA7" strokeWidth={3} fill="url(#revenueGrad)" dot={{ fill: '#1CACD8', r: 3.5, strokeWidth: 0 }} activeDot={{ r: 6, fill: '#016BA7', stroke: '#fff', strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="bg-white border border-nature-border rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-3 h-3 rounded-full" style={{ background: '#1CACD8' }} />
              <h2 className="text-sm font-semibold tracking-widest uppercase" style={{ color: '#1CACD8' }}>Order Status</h2>
            </div>
            {loading ? (
              <div className="h-48 bg-nature-sage/20 rounded-xl animate-pulse" />
            ) : statusData.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-nature-muted text-sm">No orders yet</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={150}>
                  <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                      {statusData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-4">
                  {statusData.map(s => (
                    <div key={s.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: s.fill }} />
                        <span className="text-nature-muted capitalize">{s.name}</span>
                      </div>
                      <span className="text-nature-dark font-medium">{s.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="bg-white border border-nature-border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-nature-border">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: '#009996' }} />
              <h2 className="text-sm font-semibold tracking-widest uppercase" style={{ color: '#009996' }}>Recent Orders</h2>
            </div>
            <a href="/admin/orders" className="text-xs tracking-wider transition-colors hover:opacity-75" style={{ color: '#016BA7' }}>VIEW ALL</a>
          </div>
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-12 bg-nature-sage/20 rounded-lg animate-pulse" />)}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="p-10 text-center text-nature-muted text-sm">No orders yet.</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-nature-border/50">
                  <th className="text-left text-nature-muted text-xs tracking-wider px-6 py-3">CUSTOMER</th>
                  <th className="text-left text-nature-muted text-xs tracking-wider px-6 py-3 hidden sm:table-cell">ORDER ID</th>
                  <th className="text-left text-nature-muted text-xs tracking-wider px-6 py-3 hidden md:table-cell">DATE</th>
                  <th className="text-right text-nature-muted text-xs tracking-wider px-6 py-3">AMOUNT</th>
                  <th className="text-right text-nature-muted text-xs tracking-wider px-6 py-3">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => (
                  <tr key={order.id} className="border-b border-nature-border/30 last:border-0 hover:bg-nature-sage/10 transition-colors">
                    <td className="px-6 py-3 text-nature-dark font-medium">{order.customer_name}</td>
                    <td className="px-6 py-3 text-nature-muted font-mono text-xs hidden sm:table-cell">#{order.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-6 py-3 text-nature-muted text-xs hidden md:table-cell">
                      {new Date(order.created_at).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-3 font-semibold text-right" style={{ color: '#016BA7' }}>{formatMMK(order.total_amount)}</td>
                    <td className="px-6 py-3 text-right">
                      <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full capitalize ${
                        order.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                        order.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                        order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-sky-100 text-sky-800'
                      }`}>
                        {order.status === 'completed' && <CheckCircle className="w-3 h-3" />}
                        {order.status === 'cancelled' && <XCircle className="w-3 h-3" />}
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
