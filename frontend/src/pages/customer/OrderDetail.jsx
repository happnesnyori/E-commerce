import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, Package } from 'lucide-react';
import { api } from '../../services/api';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.orders.detail(id);
        if (!cancelled) setOrder(data);
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  if (loading) return <div className="pt-32 text-center text-muted">Loading...</div>;
  if (!order) return <div className="pt-32 text-center"><h1 className="font-serif text-4xl mb-4">Order Not Found</h1><Link to="/account/orders" className="text-accent">Back to Orders</Link></div>;

  return (
    <div className="pt-24 lg:pt-32 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-2 text-sm text-muted mb-8">
          <Link to="/account" className="hover:text-primary">Account</Link>
          <ChevronRight size={14} />
          <Link to="/account/orders" className="hover:text-primary">Orders</Link>
          <ChevronRight size={14} />
          <span className="text-primary">#{order.order_number}</span>
        </nav>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-serif text-3xl">Order #{order.order_number}</h1>
            <p className="text-muted mt-1">{new Date(order.order_date).toLocaleDateString()}</p>
          </div>
          <span className={`px-3 py-1 text-sm font-medium rounded-full ${
            order.status === 'delivered' ? 'bg-green-100 text-green-700' :
            order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
            'bg-yellow-100 text-yellow-700'
          }`}>{order.status}</span>
        </div>

        <div className="bg-white border border-border p-6 mb-6">
          <h2 className="font-semibold mb-4">Shipping Address</h2>
          <p className="text-muted text-sm">{order.shipping_address || 'No address provided'}</p>
        </div>

        <div className="bg-white border border-border overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="font-semibold">Order Items</h2>
          </div>
          <div className="divide-y divide-border">
            {order.items?.map(item => (
              <div key={item.id} className="px-6 py-4 flex items-center gap-4">
                <div className="w-16 h-16 bg-gray-100 flex-shrink-0">
                  <img src={item.image_url} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{item.name}</p>
                  <p className="text-xs text-muted">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-medium">${(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="px-6 py-4 border-t border-border flex justify-between font-semibold">
            <span>Total</span>
            <span>${Number(order.total_amount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
