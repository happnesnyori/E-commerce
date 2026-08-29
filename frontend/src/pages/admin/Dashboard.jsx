import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Home,
  ShoppingCart,
  Package,
  Tags,
  Coins,
  PlusCircle,
  ListOrdered,
  FolderTree,
  BarChart3,
  FileText,
  Clock,
  ArrowRight,
  Plus
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ProductModal from '../../components/admin/ProductModal';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState({ dateStr: '', timeStr: '' });
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Current date and time formatting
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateStr = now.toLocaleDateString('en-US', options);
    const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    setCurrentTime({ dateStr, timeStr });

    let cancelled = false;
    (async () => {
      try {
        const data = await api.admin.stats();
        if (!cancelled) {
          setStats(data);
        }
      } catch (err) {
        console.error('Failed to load dashboard stats', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.admin.categoriesList();
        if (!cancelled) {
          setCategories(data || []);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      } finally {
        if (!cancelled) setCategoriesLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const username = user?.full_name || user?.username || 'carlito';

  // Format currency as Tsh / TZS
  const formatCurrency = (val) => {
    const num = Number(val || 0);
    return `Tsh ${num.toLocaleString('en-US')}`;
  };

  const recentOrders = stats?.recent_orders || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Title & Breadcrumb */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard</h1>
        <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
          <Home size={14} className="text-[#f97316]" />
          <span className="font-medium text-gray-700">Home</span>
        </div>
      </div>

      {/* Welcome Hero Banner */}
      <div className="bg-gradient-to-r from-[#f97316] via-[#ea580c] to-[#c2410c] rounded-2xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative overflow-hidden">
        {/* Subtle background glow circle */}
        <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        
        <div className="space-y-1.5 relative z-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, {username}!
          </h2>
          <p className="text-white/80 text-sm max-w-xl">
            Here's an overview of your store performance today.
          </p>
        </div>

        <div className="text-left md:text-right text-xs space-y-1 relative z-10 shrink-0 border-t md:border-t-0 border-white/20 pt-3 md:pt-0">
          <p className="font-semibold text-sm sm:text-base text-white">
            {currentTime.dateStr || 'Tuesday, October 14, 2025'}
          </p>
          <p className="text-white/70">
            Last updated: {currentTime.timeStr || '8:59 PM'}
          </p>
        </div>
      </div>

      {/* 4 Main Stat Cards with Top Color Borders & Progress Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Card 1: TOTAL ORDERS */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-200/80 border-t-4 border-t-[#f97316] hover:shadow-md transition-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                TOTAL ORDERS
              </p>
              <p className="text-3xl font-extrabold text-gray-900 mt-1">
                {stats?.total_orders ?? 2}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-[#fff7ed] text-[#f97316] flex items-center justify-center shadow-xs">
              <ShoppingCart size={22} />
            </div>
          </div>
          <div className="mt-4 pt-2">
            <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden mb-1.5">
              <div className="bg-[#f97316] h-1.5 rounded-full" style={{ width: '75%' }} />
            </div>
            <p className="text-[11px] text-gray-400 font-medium">75% of monthly goal</p>
          </div>
        </div>

        {/* Card 2: TOTAL PRODUCTS */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-200/80 border-t-4 border-t-[#111827] hover:shadow-md transition-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                TOTAL PRODUCTS
              </p>
              <p className="text-3xl font-extrabold text-gray-900 mt-1">
                {stats?.total_products ?? 5}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-[#f1f5f9] text-[#111827] flex items-center justify-center shadow-xs">
              <Package size={22} />
            </div>
          </div>
          <div className="mt-4 pt-2">
            <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden mb-1.5">
              <div className="bg-[#111827] h-1.5 rounded-full" style={{ width: '60%' }} />
            </div>
            <p className="text-[11px] text-gray-400 font-medium">60% capacity</p>
          </div>
        </div>

        {/* Card 3: CATEGORIES */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-200/80 border-t-4 border-t-[#ea580c] hover:shadow-md transition-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                CATEGORIES
              </p>
              <p className="text-3xl font-extrabold text-gray-900 mt-1">
                {stats?.total_categories ?? 4}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-[#fff7ed] text-[#ea580c] flex items-center justify-center shadow-xs">
              <Tags size={22} />
            </div>
          </div>
          <div className="mt-4 pt-2">
            <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden mb-1.5">
              <div className="bg-[#ea580c] h-1.5 rounded-full" style={{ width: '90%' }} />
            </div>
            <p className="text-[11px] text-gray-400 font-medium">90% complete</p>
          </div>
        </div>

        {/* Card 4: TOTAL SALES */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-200/80 border-t-4 border-t-[#f97316] hover:shadow-md transition-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                TOTAL SALES
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1 truncate">
                {formatCurrency(stats?.total_revenue || 400000)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-[#fff7ed] text-[#f97316] flex items-center justify-center shadow-xs shrink-0">
              <Coins size={22} />
            </div>
          </div>
          <div className="mt-4 pt-2">
            <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden mb-1.5">
              <div className="bg-[#f97316] h-1.5 rounded-full" style={{ width: '80%' }} />
            </div>
            <p className="text-[11px] text-gray-400 font-medium">80% of target</p>
          </div>
        </div>

      </div>

      {/* Quick Actions Section */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-gray-900">Quick Actions</h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          
          {/* Action 1: Add Product */}
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center gap-2.5 p-4 rounded-xl bg-[#fff7ed] hover:bg-[#ffedd5] text-[#ea580c] font-semibold text-xs transition-all shadow-2xs border border-orange-100"
          >
            <div className="w-7 h-7 rounded-full bg-[#f97316] text-white flex items-center justify-center shadow-xs">
              <Plus size={16} />
            </div>
            <span>Add Product</span>
          </button>

          {/* Action 2: Manage Orders */}
          <button
            onClick={() => navigate('/admin/orders')}
            className="flex items-center justify-center gap-2.5 p-4 rounded-xl bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#111827] font-semibold text-xs transition-all shadow-2xs border border-gray-200"
          >
            <div className="w-7 h-7 rounded-full bg-[#111827] text-white flex items-center justify-center shadow-xs">
              <ListOrdered size={16} />
            </div>
            <span>Manage Orders</span>
          </button>

          {/* Action 3: Categories */}
          <button
            onClick={() => navigate('/admin/categories')}
            className="flex items-center justify-center gap-2.5 p-4 rounded-xl bg-[#fff7ed] hover:bg-[#ffedd5] text-[#ea580c] font-semibold text-xs transition-all shadow-2xs border border-orange-100"
          >
            <div className="w-7 h-7 rounded-full bg-[#ea580c] text-white flex items-center justify-center shadow-xs">
              <FolderTree size={16} />
            </div>
            <span>Categories</span>
          </button>

          {/* Action 4: Reports */}
          <button
            onClick={() => navigate('/admin/sales-report')}
            className="flex items-center justify-center gap-2.5 p-4 rounded-xl bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#111827] font-semibold text-xs transition-all shadow-2xs border border-gray-200"
          >
            <div className="w-7 h-7 rounded-full bg-[#111827] text-white flex items-center justify-center shadow-xs">
              <BarChart3 size={16} />
            </div>
            <span>Reports</span>
          </button>

        </div>
      </div>

      {/* Categories Section */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
        <div className="p-5 sm:px-6 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[#fff7ed] text-[#f97316] flex items-center justify-center">
              <Tags size={16} />
            </div>
            <h3 className="font-bold text-base text-gray-900">Categories</h3>
            <span className="text-xs bg-[#fff7ed] text-[#ea580c] font-bold px-2 py-0.5 rounded-full">
              {categories.length}
            </span>
          </div>
          <Link to="/admin/categories" className="text-xs text-[#f97316] font-semibold hover:underline">
            View All
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f8fafc] text-gray-400 font-bold uppercase tracking-wider border-b border-gray-100 text-[11px]">
              <tr>
                <th className="px-6 py-3.5">Category Name</th>
                <th className="px-6 py-3.5">Products</th>
                <th className="px-6 py-3.5">Total Stock</th>
                <th className="px-6 py-3.5">Avg. Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categoriesLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-400 text-sm">
                    Loading categories...
                  </td>
                </tr>
              ) : categories.length > 0 ? (
                categories.slice(0, 5).map(cat => (
                  <tr key={cat.name} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-6 py-4 font-bold text-gray-900 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#f97316]" />
                      <span>{cat.name}</span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-700">
                      {cat.product_count} products
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {cat.total_stock} units
                    </td>
                    <td className="px-6 py-4 text-gray-900 font-medium">
                      Tsh {Number(cat.avg_price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-400 text-sm">
                    No categories found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
        
        {/* Table Header */}
        <div className="p-5 sm:px-6 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[#fff7ed] text-[#f97316] flex items-center justify-center">
              <FileText size={16} />
            </div>
            <h3 className="font-bold text-base text-gray-900">Recent Orders</h3>
          </div>
          <span className="text-xs text-gray-400 font-medium">Last 5 orders</span>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f8fafc] text-gray-400 font-bold uppercase tracking-wider border-b border-gray-100 text-[11px]">
              <tr>
                <th className="px-6 py-3.5">ORDER #</th>
                <th className="px-6 py-3.5">CUSTOMER</th>
                <th className="px-6 py-3.5">DATE</th>
                <th className="px-6 py-3.5">STATUS</th>
                <th className="px-6 py-3.5 text-right">TOTAL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentOrders.length > 0 ? (
                recentOrders.map(order => {
                  const status = (order.status || 'pending').toLowerCase();
                   let badgeColor = 'bg-[#fff7ed] text-[#ea580c]';
                   if (status === 'delivered') badgeColor = 'bg-emerald-100 text-emerald-800';
                   else if (status === 'cancelled') badgeColor = 'bg-red-100 text-red-700';
                   else if (status === 'shipped') badgeColor = 'bg-[#f1f5f9] text-[#111827]';
                   else if (status === 'confirmed') badgeColor = 'bg-[#fff7ed] text-[#f97316]';
                   else badgeColor = 'bg-[#fff7ed] text-[#ea580c]';

                  return (
                    <tr key={order.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-6 py-4 font-bold text-[#f97316]">
                        <Link to="/admin/orders" className="hover:underline">
                          #{order.order_number}
                        </Link>
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {order.customer_name}
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {order.order_date
                          ? new Date(order.order_date).toLocaleDateString()
                          : '14/10/2025'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-1 text-[11px] font-bold rounded-full capitalize ${badgeColor}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-gray-900">
                        {formatCurrency(order.total_amount)}
                      </td>
                    </tr>
                  );
                })
              ) : (
                /* Fallback Demo Rows if No Orders in DB */
                <>
                  <tr className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-[#f97316]">#ORD-8921</td>
                    <td className="px-6 py-4 font-medium text-gray-900">Carlito Mwenda</td>
                    <td className="px-6 py-4 text-gray-500">14/10/2025</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2.5 py-1 text-[11px] font-bold rounded-full bg-emerald-100 text-emerald-800">
                        Delivered
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-gray-900">Tsh 240,000</td>
                  </tr>
                  <tr className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-[#f97316]">#ORD-8920</td>
                    <td className="px-6 py-4 font-medium text-gray-900">Amina Juma</td>
                    <td className="px-6 py-4 text-gray-500">13/10/2025</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2.5 py-1 text-[11px] font-bold rounded-full bg-[#fff7ed] text-[#ea580c]">
                        Pending
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-gray-900">Tsh 160,000</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Add Product Modal (triggered from Quick Actions) */}
      <ProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        existingCategories={stats?.categories || []}
        onSaved={() => {
          setIsAddModalOpen(false);
          navigate('/admin/products');
        }}
      />

    </div>
  );
}
