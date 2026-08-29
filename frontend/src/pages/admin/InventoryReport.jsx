import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  ChevronRight,
  Printer,
  Boxes,
  Package,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  TrendingDown,
  ArrowRight
} from 'lucide-react';
import { api, normalizeImage } from '../../services/api';

export default function AdminInventoryReport() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.admin.inventoryReport();
        setData(res);
      } catch (err) {
        console.error('Failed to load inventory report', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const formatCurrency = (val) => {
    const num = Number(val || 0);
    return `TZS ${num.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Inventory Report</h1>
          <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
            <Home size={14} className="text-gray-400" />
            <Link to="/admin" className="hover:text-gray-700">Dashboard</Link>
            <ChevronRight size={12} className="text-gray-400" />
            <span className="font-medium text-gray-700">Inventory Report</span>
          </div>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-white bg-gray-50 shadow-2xs transition-colors self-start"
        >
          <Printer size={15} />
          <span>Print Report</span>
        </button>
      </div>

      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs border-t-4 border-t-blue-500">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Stock Units</p>
          <p className="text-3xl font-extrabold text-gray-900 mt-1">{data?.total_stock_units || 0}</p>
          <p className="text-xs text-muted mt-1">{data?.total_products || 0} unique product items</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs border-t-4 border-t-emerald-500">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Valuation</p>
          <p className="text-2xl font-extrabold text-emerald-900 mt-1">{formatCurrency(data?.inventory_valuation || 0)}</p>
          <p className="text-xs text-muted mt-1">Gross retail value</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs border-t-4 border-t-amber-500">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Low Stock Warnings</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-1">
            {(data?.low_stock_items?.length || 0) + (data?.out_of_stock_items?.length || 0)}
          </p>
          <p className="text-xs text-muted mt-1">{data?.out_of_stock_items?.length || 0} completely out of stock</p>
        </div>
      </div>

      {/* Low Stock Items Section */}
      {data?.low_stock_items && data.low_stock_items.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base text-gray-900 flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-500" />
              <span>Low Stock Items (Needs Restocking)</span>
            </h2>
            <Link to="/admin/products" className="text-xs font-semibold text-blue-600 hover:underline">
              Restock in Manager
            </Link>
          </div>

          <div className="divide-y divide-gray-100">
            {data.low_stock_items.map(item => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={normalizeImage(item.image_url)}
                    alt={item.name}
                    className="w-12 h-14 object-cover rounded border border-gray-200"
                  />
                  <div>
                    <p className="font-semibold text-sm text-gray-900">{item.name}</p>
                    <p className="text-xs text-muted">{item.category} • ${Number(item.price)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-amber-100 text-amber-800">
                    {item.stock} in stock
                  </span>
                  <Link
                    to="/admin/products"
                    className="text-xs font-semibold text-blue-600 px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    Adjust
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Breakdown Table */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h3 className="font-bold text-base text-gray-900">Inventory by Category</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f8fafc] text-gray-400 font-bold uppercase tracking-wider border-b border-gray-100 text-[11px]">
              <tr>
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Products Count</th>
                <th className="px-6 py-3.5">Total Stock Units</th>
                <th className="px-6 py-3.5 text-right">Category Valuation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data?.category_breakdown?.map(cat => (
                <tr key={cat.category} className="hover:bg-gray-50/80">
                  <td className="px-6 py-4 font-bold text-gray-900">{cat.category}</td>
                  <td className="px-6 py-4">{cat.product_count} products</td>
                  <td className="px-6 py-4 font-semibold text-gray-700">{cat.total_stock} units</td>
                  <td className="px-6 py-4 text-right font-bold text-gray-900">{formatCurrency(cat.valuation)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
