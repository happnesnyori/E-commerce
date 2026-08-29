import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { api } from '../../services/api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.orders.list();
        if (!cancelled) setOrders(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="pt-24 lg:pt-32 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl lg:text-5xl mb-8">My Orders</h1>
        {loading ? <p className="text-muted">Loading...</p> : orders.length === 0 ? (
          <div className="text-center py-20">
            <Package size={64} className="mx-auto text-border mb-6" />
            <p className="text-muted">You have no orders yet.</p>
            <Link to="/shop" className="inline-flex items-center gap-2 mt-6 text-accent hover:underline">Continue Shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <Link key={order.id} to={`/account/orders/${order.id}`} className="block bg-white border border-border p-6 hover:border-primary transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Order #{order.order_number}</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                    order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>{order.status}</span>
                </div>
                <p className="text-sm text-muted">{new Date(order.order_date).toLocaleDateString()}</p>
                 <p className="font-semibold mt-2">${Number(order.total_amount)}</p>
                <p className="text-sm text-muted">{order.items?.length || 0} items</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
