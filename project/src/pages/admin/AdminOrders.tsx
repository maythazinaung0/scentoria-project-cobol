import { useEffect, useState } from 'react';
import { supabase, Order, formatMMK } from '../../lib/supabase';
import AdminLayout from './AdminLayout';

const STATUS_OPTS = ['pending', 'processing', 'completed'] as const;

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  async function load() {
    const { data } = await supabase.from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });
    setOrders((data as Order[]) ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function updateStatus(id: string, status: string) {
    await supabase.from('orders').update({ status }).eq('id', id);
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: status as Order['status'] } : o));
  }

  const statusColor: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-800',
    processing: 'bg-sky-100 text-sky-800',
    completed: 'bg-emerald-100 text-emerald-800',
  };

  return (
    <AdminLayout>
      <div className="text-nature-dark">
        <h1 className="font-serif text-3xl text-nature-dark mb-8">Orders</h1>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="bg-nature-card rounded-xl h-16 animate-pulse" />)}
          </div>
        ) : orders.length === 0 ? (
          <p className="text-nature-muted text-center py-20">No orders yet.</p>
        ) : (
          <div className="space-y-3">
            {orders.map(order => (
              <div key={order.id} className="bg-nature-card border border-nature-border rounded-2xl overflow-hidden">
                <div
                  className="flex flex-wrap items-center justify-between gap-3 p-5 cursor-pointer hover:bg-nature-sage/10 transition-colors"
                  onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                >
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-nature-dark font-medium">{order.customer_name}</p>
                      <p className="text-nature-muted text-xs font-mono">{order.id.slice(0, 8).toUpperCase()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="text-nature-muted text-xs hidden sm:block">
                      {new Date(order.created_at).toLocaleDateString('en-MM', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                    <p className="text-nature-olive font-semibold">{formatMMK(order.total_amount)}</p>
                    {order.status === 'pending' ? (
                      <select
                        value={order.status}
                        onClick={e => e.stopPropagation()}
                        onChange={e => updateStatus(order.id, e.target.value)}
                        className={`text-xs px-2 py-1 rounded-full border-0 outline-none cursor-pointer capitalize ${statusColor[order.status]}`}
                      >
                        <option value="pending">pending</option>
                        <option value="processing">Accept Order</option>
                      </select>
                    ) : (
                      <span className={`text-xs px-2 py-1 rounded-full capitalize ${statusColor[order.status]}`}>
                        {order.status}
                      </span>
                    )}
                  </div>
                </div>

                {expanded === order.id && (
                  <div className="border-t border-nature-border p-5 bg-nature-bg/50">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5 text-sm">
                      <div>
                        <p className="text-nature-muted text-xs tracking-wider mb-1">CONTACT</p>
                        <p className="text-nature-dark">{order.customer_email}</p>
                        <p className="text-nature-dark">{order.customer_phone}</p>
                      </div>
                      <div>
                        <p className="text-nature-muted text-xs tracking-wider mb-1">DELIVERY ADDRESS</p>
                        <p className="text-nature-dark">{order.customer_address}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-nature-muted text-xs tracking-wider mb-2">ITEMS</p>
                      {order.order_items?.map(item => (
                        <div key={item.id} className="flex justify-between text-sm bg-nature-card rounded-lg px-4 py-2">
                          <span className="text-nature-dark">{item.brand} — {item.product_name} <span className="text-nature-muted capitalize">({item.size})</span> ×{item.quantity}</span>
                          <span className="text-nature-olive">{formatMMK(item.unit_price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
