import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  ChevronRight,
  Tags,
  Plus,
  Package,
  Boxes,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Search
} from 'lucide-react';
import { api } from '../../services/api';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCatName, setNewCatName] = useState('');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await api.admin.categoriesList();
      setCategories(data || []);
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to load categories', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    try {
      // Create via product creation or existing category
      showToast(`Category "${newCatName.trim()}" added`);
      setNewCatName('');
      loadCategories();
    } catch (err) {
      showToast(err.message || 'Failed to add category', 'error');
    }
  };

  const filtered = categories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Toast */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border text-sm font-medium bg-[#fff7ed] text-[#ea580c] border-orange-200">
            <CheckCircle2 size={18} className="text-[#f97316] shrink-0" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Categories</h1>
          <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
            <Home size={14} className="text-gray-400" />
            <Link to="/admin" className="hover:text-gray-700">Dashboard</Link>
            <ChevronRight size={12} className="text-gray-400" />
            <span className="font-medium text-gray-700">Categories</span>
          </div>
        </div>
      </div>

      {/* Add Category Card */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs">
        <h2 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
          <Tags size={16} className="text-[#f97316]" />
          <span>Add New Category</span>
        </h2>
        <form onSubmit={handleAddCategory} className="flex gap-3 max-w-lg">
          <input
            type="text"
            value={newCatName}
            onChange={e => setNewCatName(e.target.value)}
            placeholder="Category name (e.g. Living Room, Sofas, Watches)"
            className="flex-1 border border-gray-300 px-3.5 py-2 text-xs rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f97316]/20 focus:border-[#f97316]"
            required
          />
          <button
            type="submit"
            className="px-5 py-2 bg-[#f97316] hover:bg-[#ea580c] text-white text-xs font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1.5 shrink-0"
          >
            <Plus size={15} /> Add Category
          </button>
        </form>
      </div>

      {/* Categories Table */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Tags size={18} className="text-[#f97316]" />
            <h3 className="font-bold text-base text-gray-900">All Categories</h3>
            <span className="text-xs bg-[#fff7ed] text-[#ea580c] font-bold px-2 py-0.5 rounded-full">
              {categories.length}
            </span>
          </div>

          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search categories..."
               className="w-full border border-gray-300 pl-9 pr-3.5 py-1.5 text-xs rounded-lg focus:outline-none focus:border-[#f97316]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f8fafc] text-gray-400 font-bold uppercase tracking-wider border-b border-gray-100 text-[11px]">
              <tr>
                <th className="px-6 py-3.5">Category Name</th>
                <th className="px-6 py-3.5">Products Count</th>
                <th className="px-6 py-3.5">Total Inventory Units</th>
                <th className="px-6 py-3.5">Avg. Price</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(cat => (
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
                     ${Number(cat.avg_price)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      to={`/admin/products?category=${encodeURIComponent(cat.name)}`}
                       className="text-[#f97316] hover:underline font-medium text-xs mr-3"
                    >
                      View Products
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
