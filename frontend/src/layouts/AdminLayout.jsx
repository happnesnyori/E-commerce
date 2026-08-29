import { useState, useRef, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Users,
  TrendingUp,
  Boxes,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Plus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [productsSubmenuOpen, setProductsSubmenuOpen] = useState(true);

  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const userDropdownRef = useRef(null);
  const notifDropdownRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path, exact = false) => {
    if (exact) return location.pathname === path;
    return location.pathname === path || (path !== '/admin' && location.pathname.startsWith(path));
  };

  const username = user?.full_name || user?.username || 'carlito';
  const userInitial = username.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#f1f5f9] flex flex-col font-sans">
      
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#111827] text-gray-300 flex flex-col justify-between transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 shadow-xl`}
      >
        {/* Sidebar Header */}
        <div>
          <div className="h-16 flex items-center gap-3 px-6 border-b border-gray-800 bg-[#0f172a]">
            <div className="w-8 h-8 rounded-lg bg-[#f97316] flex items-center justify-center text-white shadow-sm font-bold text-base">
              <ShieldCheck size={20} />
            </div>
            <div>
              <span className="font-bold text-lg text-white tracking-wide">
                Carlito Admin
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 py-4 space-y-1.5 overflow-y-auto max-h-[calc(100vh-140px)]">
            
            {/* Dashboard */}
            <Link
              to="/admin"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive('/admin', true)
                  ? 'bg-[#f97316] text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              }`}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </Link>

            {/* Products */}
            <div>
              <div
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                  isActive('/admin/products')
                    ? 'bg-[#f97316] text-white shadow-md'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
                }`}
                onClick={() => navigate('/admin/products')}
              >
                <div className="flex items-center gap-3">
                  <Package size={18} />
                  <span>Products</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setProductsSubmenuOpen(!productsSubmenuOpen);
                  }}
                  className="p-1 hover:text-white"
                >
                  <ChevronDown
                    size={15}
                    className={`transition-transform duration-200 ${
                      productsSubmenuOpen ? 'rotate-0' : '-rotate-90'
                    }`}
                  />
                </button>
              </div>

              {/* Submenu */}
              {productsSubmenuOpen && (
                <div className="pl-9 pr-2 py-1 space-y-1">
                  <Link
                    to="/admin/products"
                    onClick={() => setSidebarOpen(false)}
                    className={`block px-3 py-1.5 rounded-md text-xs transition-colors ${
                      location.pathname === '/admin/products'
                        ? 'text-white font-semibold bg-gray-800/50'
                        : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
                    }`}
                  >
                    All Products
                  </Link>
                </div>
              )}
            </div>

            {/* Categories */}
            <Link
              to="/admin/categories"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive('/admin/categories')
                  ? 'bg-[#f97316] text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              }`}
            >
              <Tags size={18} />
              <span>Categories</span>
            </Link>

            {/* Orders */}
            <Link
              to="/admin/orders"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive('/admin/orders')
                  ? 'bg-[#f97316] text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              }`}
            >
              <ShoppingCart size={18} />
              <span>Orders</span>
            </Link>

            {/* Customers */}
            <Link
              to="/admin/customers"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive('/admin/customers')
                  ? 'bg-[#f97316] text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              }`}
            >
              <Users size={18} />
              <span>Customers</span>
            </Link>

            {/* Section Divider: ANALYTICS & REPORTS */}
            <div className="pt-4 pb-1 px-3">
              <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest">
                Analytics & Reports
              </p>
            </div>

            {/* Sales Report */}
            <Link
              to="/admin/sales-report"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive('/admin/sales-report')
                  ? 'bg-[#f97316] text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              }`}
            >
              <TrendingUp size={18} />
              <span>Sales Report</span>
            </Link>

            {/* Inventory Report */}
            <Link
              to="/admin/inventory-report"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive('/admin/inventory-report')
                  ? 'bg-[#f97316] text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              }`}
            >
              <Boxes size={18} />
              <span>Inventory Report</span>
            </Link>

            {/* Settings */}
            <Link
              to="/admin/settings"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive('/admin/settings')
                  ? 'bg-[#f97316] text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              }`}
            >
              <Settings size={18} />
              <span>Settings</span>
            </Link>

          </nav>
        </div>

        {/* Bottom Sign Out */}
        <div className="p-4 border-t border-gray-800/80 bg-[#0f172a]">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg border border-gray-700/80 bg-gray-800/50 hover:bg-red-600/20 hover:border-red-500/50 hover:text-red-400 text-gray-300 text-xs font-semibold tracking-wide transition-all shadow-xs"
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:ml-64 flex-1 flex flex-col min-h-screen">
        
        {/* Top Navbar */}
        <header className="bg-white border-b border-gray-200/80 h-16 sticky top-0 z-40 px-4 sm:px-6 lg:px-8 flex items-center justify-between shadow-xs">
          
          {/* Mobile hamburger */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100"
          >
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <div className="hidden sm:block">
            <span className="text-xs font-medium text-gray-500">
              E-Commerce Management Console
            </span>
          </div>

          {/* Right Top Header Actions */}
          <div className="flex items-center gap-4 ml-auto">
            
            {/* Notification Bell */}
            <div className="relative" ref={notifDropdownRef}>
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                title="Notifications"
              >
                <Bell size={20} />
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs">
                  3
                </span>
              </button>

              {/* Notifications Dropdown */}
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                    <span className="font-semibold text-xs text-gray-900 uppercase tracking-wider">
                      Notifications
                    </span>
                    <span className="text-[11px] bg-red-100 text-red-700 font-bold px-1.5 py-0.5 rounded">
                      3 New
                    </span>
                  </div>
                  <div className="divide-y divide-gray-100 text-xs">
                    <div className="p-3 hover:bg-gray-50 transition-colors">
                      <p className="font-medium text-gray-800">New Order #ORD-8921</p>
                      <p className="text-muted text-[11px] mt-0.5">Customer placed an order for TZS 140,000</p>
                      <span className="text-[10px] text-gray-400 mt-1 block">5 minutes ago</span>
                    </div>
                    <div className="p-3 hover:bg-gray-50 transition-colors">
                      <p className="font-medium text-amber-700">Low Stock Alert</p>
                      <p className="text-muted text-[11px] mt-0.5">Short Pant is down to 1 unit</p>
                      <span className="text-[10px] text-gray-400 mt-1 block">1 hour ago</span>
                    </div>
                    <div className="p-3 hover:bg-gray-50 transition-colors">
                      <p className="font-medium text-gray-800">New Customer Registration</p>
                      <p className="text-muted text-[11px] mt-0.5">Jane Doe registered an account</p>
                      <span className="text-[10px] text-gray-400 mt-1 block">3 hours ago</span>
                    </div>
                  </div>
                  <div className="p-2 border-t border-gray-100 text-center">
                    <Link
                      to="/admin/orders"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs text-blue-600 hover:underline font-medium"
                    >
                      View All Orders
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Pill */}
            <div className="relative" ref={userDropdownRef}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-3 pl-2 pr-3 py-1.5 rounded-full hover:bg-gray-100/80 transition-all border border-transparent hover:border-gray-200"
              >
                <div className="w-9 h-9 rounded-full bg-[#f97316] text-white font-bold flex items-center justify-center text-sm shadow-xs">
                  {userInitial}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-semibold text-gray-900 leading-tight">
                    {username}
                  </p>
                  <p className="text-[11px] text-gray-500 leading-tight">
                    Administrator
                  </p>
                </div>
                <ChevronDown size={14} className="text-gray-400 hidden sm:block" />
              </button>

              {/* User Dropdown Menu */}
              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white border border-gray-200 rounded-xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-4 py-2 border-b border-gray-100 sm:hidden">
                    <p className="text-xs font-semibold text-gray-900">{username}</p>
                    <p className="text-[11px] text-gray-500">Administrator</p>
                  </div>
                  <Link
                    to="/admin/settings"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Settings size={15} />
                    <span>Store Settings</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors text-left"
                  >
                    <LogOut size={15} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* Page Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="py-4 text-center text-xs text-gray-500 border-t border-gray-200/60 bg-white/50">
          Full supportive admin panel for business management and analysis.
        </footer>
      </div>

      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
