import { useState, useEffect } from 'react';
import { ChevronDown, ShoppingCart } from 'lucide-react';
import { api } from '../../services/api';

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [updating, setUpdating] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await api.admin.orders();
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      await api.admin.updateOrderStatus(orderId, newStatus, '');
      loadOrders();
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdating(null);
    }
  };

  const filtered = statusFilter ? orders.filter(o => o.status === statusFilter) : orders;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-gray-900">Orders</h1>
        <p className="text-xs sm:text-sm text-muted mt-1">Manage and track customer orders.</p>
      </div>
      <div className="mb-6">
        <div className="relative inline-block">
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="appearance-none border border-border px-4 py-2 pr-8 text-sm focus:outline-none focus:border-[#f97316] bg-white">
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          <ChevronDown size={16} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-muted" />
        </div>
      </div>
      {loading ? <p className="text-muted">Loading...</p> : (
        <div className="bg-white border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-border">
              <tr>
                <th className="text-left px-6 py-3 font-medium">Order #</th>
                <th className="text-left px-6 py-3 font-medium">Customer</th>
                <th className="text-left px-6 py-3 font-medium">Date</th>
                <th className="text-left px-6 py-3 font-medium">Total</th>
                <th className="text-left px-6 py-3 font-medium">Status</th>
                <th className="text-left px-6 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(order => (
                <tr key={order.id}>
                  <td className="px-6 py-4 font-medium text-[#f97316]">{order.order_number}</td>
                  <td className="px-6 py-4">{order.user_id}</td>
                  <td className="px-6 py-4">{order.order_date ? new Date(order.order_date).toLocaleDateString() : '-'}</td>
                   <td className="px-6 py-4">${Number(order.total_amount)}</td>
                  <td className="px-6 py-4">
                     <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                       order.status === 'delivered' ? 'bg-emerald-100 text-emerald-700' :
                       order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                       'bg-[#fff7ed] text-[#ea580c]'
                     }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={order.status}
                      onChange={e => handleStatusChange(order.id, e.target.value)}
                      disabled={updating === order.id}
                       className="border border-border px-2 py-1 text-xs focus:outline-none focus:border-[#f97316]"
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
