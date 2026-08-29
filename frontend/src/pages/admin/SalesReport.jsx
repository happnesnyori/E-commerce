import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  ChevronRight,
  Printer,
  Calendar,
  Filter,
  ShoppingCart,
  Package,
  Tags,
  Users,
  TrendingUp,
  PieChart,
  ArrowRight,
  CheckCircle2,
  Clock,
  XCircle,
  Download
} from 'lucide-react';
import { api } from '../../services/api';

export default function AdminSalesReport() {
  const [startDate, setStartDate] = useState('2025-09-14');
  const [endDate, setEndDate] = useState('2025-10-14');
  const [period, setPeriod] = useState('Daily'); // Daily, Weekly, Monthly
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReport = async () => {
    setLoading(true);
    try {
      const data = await api.admin.salesReport({
        start_date: startDate,
        end_date: endDate,
        period: period.toLowerCase()
      });
      setReportData(data);
    } catch (err) {
      console.error('Failed to load sales report', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [period]);

  const handleApplyFilter = (e) => {
    e.preventDefault();
    loadReport();
  };

  const handlePrint = () => {
    window.print();
  };

  // Format currency in TZS
  const formatCurrency = (val) => {
    const num = Number(val || 0);
    return `TZS ${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Data for chart visualization
  const totalSalesVal = reportData?.total_sales ?? 400000;
  const totalOrdersVal = reportData?.total_orders ?? 2;
  const avgOrderVal = reportData?.avg_order_value ?? 183333.33;
  const newCustomersVal = reportData?.new_customers ?? 3;

  const ordersByStatus = reportData?.orders_by_status || {
    delivered: 2,
    shipped: 0,
    confirmed: 0,
    pending: 0,
    cancelled: 0
  };

  const deliveredCount = ordersByStatus.delivered || 0;
  const pendingCount = ordersByStatus.pending || 0;
  const totalStatusCount = (deliveredCount + pendingCount) || 1;
  const deliveredPercentage = Math.round((deliveredCount / totalStatusCount) * 100);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Sales Report</h1>
          <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
            <Home size={14} className="text-gray-400" />
            <Link to="/admin" className="hover:text-gray-700">Dashboard</Link>
            <ChevronRight size={12} className="text-gray-400" />
            <span className="font-medium text-gray-700">Sales Report</span>
          </div>
        </div>

        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-white bg-gray-50 shadow-2xs transition-colors self-start"
        >
          <Printer size={15} />
          <span>Print Report</span>
        </button>
      </div>

      {/* Filter Report Section */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs">
        <div className="flex items-center gap-2 mb-4 text-gray-900 font-bold text-sm">
          <Calendar size={16} className="text-blue-600" />
          <span>Filter Report</span>
        </div>

        <form onSubmit={handleApplyFilter} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Start Date
            </label>
            <div className="relative">
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full border border-gray-300 px-3.5 py-2.5 text-xs rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-gray-800 bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              End Date
            </label>
            <div className="relative">
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="w-full border border-gray-300 px-3.5 py-2.5 text-xs rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-gray-800 bg-white"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors flex items-center justify-center gap-2"
            >
              <Filter size={14} />
              <span>Apply Filter</span>
            </button>
          </div>
        </form>
      </div>

      {/* 4 Solid Vibrant Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Card 1: Total Sales (Blue) */}
        <div className="bg-blue-600 text-white rounded-2xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-blue-100 uppercase tracking-wide">
                Total Sales
              </p>
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white">
                <ShoppingCart size={20} />
              </div>
            </div>
            <p className="text-2xl font-extrabold tracking-tight">
              {formatCurrency(totalSalesVal)}
            </p>
            <p className="text-[11px] text-blue-200 mt-1 flex items-center gap-1">
              <Calendar size={12} /> Sep 14 - Oct 14, 2025
            </p>
          </div>

          <div className="pt-4 mt-3 border-t border-white/20">
            <Link
              to="/admin/orders"
              className="text-xs font-medium text-white/90 hover:text-white flex items-center justify-between"
            >
              <span>View Orders</span>
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>

        {/* Card 2: Total Orders (Emerald Green) */}
        <div className="bg-emerald-600 text-white rounded-2xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-emerald-100 uppercase tracking-wide">
                Total Orders
              </p>
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white">
                <Package size={20} />
              </div>
            </div>
            <p className="text-3xl font-extrabold tracking-tight">
              {totalOrdersVal}
            </p>
            <p className="text-[11px] text-emerald-200 mt-1">
              Completed & Paid
            </p>
          </div>

          <div className="pt-4 mt-3 border-t border-white/20">
            <Link
              to="/admin/orders"
              className="text-xs font-medium text-white/90 hover:text-white flex items-center justify-between"
            >
              <span>View Details</span>
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>

        {/* Card 3: Avg. Order Value (Purple) */}
        <div className="bg-purple-600 text-white rounded-2xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-purple-100 uppercase tracking-wide">
                Avg. Order Value
              </p>
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white">
                <Tags size={20} />
              </div>
            </div>
            <p className="text-2xl font-extrabold tracking-tight">
              {formatCurrency(avgOrderVal)}
            </p>
            <p className="text-[11px] text-purple-200 mt-1">
              Per order
            </p>
          </div>

          <div className="pt-4 mt-3 border-t border-white/20">
            <button
              onClick={() => {}}
              className="text-xs font-medium text-white/90 hover:text-white flex items-center justify-between w-full"
            >
              <span>View Analytics</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Card 4: New Customers (Pink/Rose) */}
        <div className="bg-pink-600 text-white rounded-2xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-pink-100 uppercase tracking-wide">
                New Customers
              </p>
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white">
                <Users size={20} />
              </div>
            </div>
            <p className="text-3xl font-extrabold tracking-tight">
              {newCustomersVal}
            </p>
            <p className="text-[11px] text-pink-200 mt-1">
              First-time buyers
            </p>
          </div>

          <div className="pt-4 mt-3 border-t border-white/20">
            <Link
              to="/admin/customers"
              className="text-xs font-medium text-white/90 hover:text-white flex items-center justify-between"
            >
              <span>View All Customers</span>
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>

      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Sales Trend Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
              <div>
                <h3 className="font-bold text-base text-gray-900">Sales Trend</h3>
                <p className="text-xs text-gray-400 mt-0.5">Daily sales performance</p>
              </div>

              {/* Time Period Filter Pills */}
              <div className="flex bg-gray-100 p-1 rounded-lg self-start">
                {['Daily', 'Weekly', 'Monthly'].map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriod(p)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                      period === p
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-2 mb-4 text-xs font-medium text-gray-600">
              <span className="w-4 h-1 bg-blue-600 rounded-sm" />
              <span>Daily Sales (TZS)</span>
            </div>

            {/* Custom SVG Line Chart */}
            <div className="relative w-full h-64">
              <svg viewBox="0 0 600 240" className="w-full h-full">
                {/* Horizontal Grid lines and Y-axis labels */}
                <line x1="80" y1="20" x2="580" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                <text x="10" y="24" fill="#94a3b8" fontSize="10">TZS 400,000</text>

                <line x1="80" y1="65" x2="580" y2="65" stroke="#f1f5f9" strokeWidth="1" />
                <text x="10" y="69" fill="#94a3b8" fontSize="10">TZS 350,000</text>

                <line x1="80" y1="110" x2="580" y2="110" stroke="#f1f5f9" strokeWidth="1" />
                <text x="10" y="114" fill="#94a3b8" fontSize="10">TZS 300,000</text>

                <line x1="80" y1="155" x2="580" y2="155" stroke="#f1f5f9" strokeWidth="1" />
                <text x="10" y="159" fill="#94a3b8" fontSize="10">TZS 250,000</text>

                <line x1="80" y1="200" x2="580" y2="200" stroke="#f1f5f9" strokeWidth="1" />
                <text x="10" y="204" fill="#94a3b8" fontSize="10">TZS 200,000</text>

                {/* Plotted Path & Fill Area */}
                <defs>
                  <linearGradient id="salesGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Area under curve */}
                <path
                  d="M 90 200 L 150 180 L 220 140 L 300 160 L 380 90 L 460 70 L 540 20 L 540 200 Z"
                  fill="url(#salesGrad)"
                />

                {/* Trend Line */}
                <path
                  d="M 90 200 L 150 180 L 220 140 L 300 160 L 380 90 L 460 70 L 540 20"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Data Points */}
                <circle cx="90" cy="200" r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                <circle cx="150" cy="180" r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                <circle cx="220" cy="140" r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                <circle cx="300" cy="160" r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                <circle cx="380" cy="90" r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                <circle cx="460" cy="70" r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                <circle cx="540" cy="20" r="5" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>

        {/* Right: Orders by Status Donut Chart */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div>
            <h3 className="font-bold text-base text-gray-900">Orders by Status</h3>
            <p className="text-xs text-gray-400 mt-0.5">Order distribution</p>

            {/* Donut Chart Visualization */}
            <div className="my-8 flex items-center justify-center">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  {/* Background Circle */}
                  <path
                    className="text-gray-100"
                    strokeWidth="4"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  {/* Delivered Segment (Blue) */}
                  <path
                    className="text-blue-600"
                    strokeDasharray={`${deliveredPercentage}, 100`}
                    strokeWidth="5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>

                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-extrabold text-gray-900">{totalOrdersVal}</span>
                  <span className="text-[10px] text-gray-400 uppercase font-semibold">Orders</span>
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-600" />
                  <span className="font-medium text-gray-700">Delivered</span>
                </div>
                <span className="font-bold text-gray-900">{deliveredCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-500" />
                  <span className="font-medium text-gray-700">Pending</span>
                </div>
                <span className="font-bold text-gray-900">{pendingCount}</span>
              </div>
            </div>
          </div>

          {/* Floating Print Action Icon */}
          <div className="pt-4 flex justify-end">
            <button
              onClick={handlePrint}
              className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 shadow-md transition-colors"
              title="Print Status Report"
            >
              <Printer size={18} />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
