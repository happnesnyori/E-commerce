import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  ChevronRight,
  Settings,
  Store,
  DollarSign,
  Mail,
  Phone,
  Shield,
  Save,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminSettings() {
  const { user } = useAuth();
  const [storeName, setStoreName] = useState('Carlito Admin');
  const [currency, setCurrency] = useState('TZS');
  const [email, setEmail] = useState(user?.email || 'admin@carlito.com');
  const [phone, setPhone] = useState('+255 700 000 000');
  const [lowStockThreshold, setLowStockThreshold] = useState('5');
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl animate-in fade-in duration-300">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Store Settings</h1>
        <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
          <Home size={14} className="text-gray-400" />
          <Link to="/admin" className="hover:text-gray-700">Dashboard</Link>
          <ChevronRight size={12} className="text-gray-400" />
          <span className="font-medium text-gray-700">Settings</span>
        </div>
      </div>

      {saved && (
        <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl">
          <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
          <span>Settings saved successfully!</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSave} className="space-y-6">
        
        {/* General Store Settings */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <Store size={16} className="text-blue-600" />
            <span>Store Profile</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Store Name</label>
              <input
                type="text"
                value={storeName}
                onChange={e => setStoreName(e.target.value)}
                className="w-full border border-gray-300 px-3.5 py-2 text-xs rounded-lg focus:outline-none focus:border-blue-500 font-medium text-gray-800"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Default Currency</label>
              <select
                value={currency}
                onChange={e => setCurrency(e.target.value)}
                className="w-full border border-gray-300 px-3.5 py-2 text-xs rounded-lg focus:outline-none focus:border-blue-500 font-medium text-gray-800 bg-white"
              >
                <option value="TZS">TZS (Tanzanian Shilling - Tsh)</option>
                <option value="USD">USD (US Dollar - $)</option>
                <option value="EUR">EUR (Euro - €)</option>
                <option value="GBP">GBP (British Pound - £)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Notification Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full border border-gray-300 px-3.5 py-2 text-xs rounded-lg focus:outline-none focus:border-blue-500 font-medium text-gray-800"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Contact Phone</label>
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full border border-gray-300 px-3.5 py-2 text-xs rounded-lg focus:outline-none focus:border-blue-500 font-medium text-gray-800"
              />
            </div>
          </div>
        </div>

        {/* Inventory Rules */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <Shield size={16} className="text-blue-600" />
            <span>Inventory Alert Rules</span>
          </h2>

          <div className="max-w-xs">
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Low Stock Warning Threshold (units)
            </label>
            <input
              type="number"
              min="1"
              value={lowStockThreshold}
              onChange={e => setLowStockThreshold(e.target.value)}
              className="w-full border border-gray-300 px-3.5 py-2 text-xs rounded-lg focus:outline-none focus:border-blue-500 font-medium text-gray-800"
            />
            <p className="text-[11px] text-muted mt-1">Products below this quantity will trigger a dashboard alert.</p>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-2"
          >
            <Save size={15} /> Save Changes
          </button>
        </div>

      </form>

    </div>
  );
}
