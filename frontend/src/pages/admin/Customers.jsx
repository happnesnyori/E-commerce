import { useState, useEffect } from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import { api } from '../../services/api';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.admin.customers();
        if (!cancelled) setCustomers(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <div>
      <h1 className="font-serif text-3xl mb-8">Customers</h1>
      {loading ? <p className="text-muted">Loading...</p> : (
        <div className="bg-white border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-border">
              <tr>
                <th className="text-left px-6 py-3 font-medium">ID</th>
                <th className="text-left px-6 py-3 font-medium">Name</th>
                <th className="text-left px-6 py-3 font-medium">Username</th>
                <th className="text-left px-6 py-3 font-medium">Email</th>
                <th className="text-left px-6 py-3 font-medium">Phone</th>
                <th className="text-left px-6 py-3 font-medium">Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map(customer => (
                <tr key={customer.id}>
                  <td className="px-6 py-4">{customer.id}</td>
                  <td className="px-6 py-4">{customer.full_name || '-'}</td>
                  <td className="px-6 py-4">{customer.username}</td>
                  <td className="px-6 py-4">{customer.email}</td>
                  <td className="px-6 py-4">{customer.phone || '-'}</td>
                  <td className="px-6 py-4">{customer.address || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
