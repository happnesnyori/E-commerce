import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Heart, User, MapPin, CreditCard, Truck, LogOut, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function Account() {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.orders.list();
        if (!cancelled) setOrders(data || []);
      } catch (_) {}
    })();
    return () => { cancelled = true; };
  }, []);

  const menuItems = [
    { icon: Package, label: 'My Orders', path: '/account/orders', count: orders.length },
    { icon: Heart, label: 'Wishlist', path: '/wishlist' },
    { icon: User, label: 'Personal Information', path: '/account/personal' },
    { icon: MapPin, label: 'Addresses', path: '/account/addresses' },
    { icon: CreditCard, label: 'Payment Methods', path: '/account/payments' },
    { icon: Truck, label: 'Order Tracking', path: '/account/tracking' },
  ];

  return (
    <div className="pt-24 lg:pt-32 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl lg:text-5xl mb-2">My Account</h1>
        <p className="text-muted mb-10">Welcome back, {user?.full_name || user?.username || 'Guest'}</p>

        <div className="space-y-3">
          {menuItems.map(item => (
            <Link
              key={item.label}
              to={item.path}
              className="flex items-center justify-between p-5 border border-border hover:border-primary transition-colors group"
            >
              <div className="flex items-center gap-4">
                <item.icon size={20} className="text-muted group-hover:text-primary transition-colors" />
                <span className="font-medium">{item.label}</span>
                {item.count !== undefined && (
                  <span className="text-sm text-muted">({item.count})</span>
                )}
              </div>
              <ChevronRight size={18} className="text-muted group-hover:text-primary transition-colors" />
            </Link>
          ))}
          <button onClick={logout} className="flex items-center justify-between p-5 border border-border hover:border-accent transition-colors w-full text-left group">
            <div className="flex items-center gap-4">
              <LogOut size={20} className="text-muted group-hover:text-accent transition-colors" />
              <span className="font-medium text-accent">Logout</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
