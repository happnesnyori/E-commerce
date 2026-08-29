import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, User, Heart, ShoppingBag, Menu, X, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useSearch } from '../context/SearchContext';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { cartCount } = useCart();
  const { wishlist } = useWishlist();
  const { openSearch } = useSearch();
  const { user, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'About Us', path: '/who-we-are' },
    { name: 'Contact', path: '/contact-us' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all font-sans">
      
      {/* Main Navbar */}
      <div className={`bg-white border-b border-gray-100 transition-all duration-300 ${
        isScrolled ? 'shadow-sm py-2' : 'py-3 sm:py-4'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            
            {/* Brand Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <img
                src="/sbk.jpg"
                alt="ELEGANCE"
                className="w-9 h-9 rounded-full object-cover shadow-sm group-hover:scale-105 transition-transform"
              />
              <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-[#ea580c]">
                ELEGANCE
              </span>
            </Link>

            {/* Center: Nav Links */}
            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map(link => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`text-xs font-bold transition-colors ${
                    location.pathname === link.path
                      ? 'text-[#f97316]'
                      : 'text-gray-700 hover:text-[#f97316]'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Right: Actions */}
            <div className="flex items-center gap-1 sm:gap-2">
               
              {/* Search */}
              <button
                onClick={openSearch}
                className="p-2 text-gray-700 hover:text-[#f97316] rounded-full hover:bg-orange-50 transition-colors"
                title="Search"
              >
                <Search size={19} />
              </button>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className="p-2 text-gray-700 hover:text-[#f97316] rounded-full hover:bg-orange-50 transition-colors relative"
                title="Wishlist"
              >
                <Heart size={19} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#f97316] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                className="p-2 text-gray-700 hover:text-[#f97316] rounded-full hover:bg-orange-50 transition-colors relative"
                title="Cart"
              >
                <ShoppingBag size={19} />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#f97316] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Account / Admin */}
              {user ? (
                user.role === 'admin' ? (
                  <Link
                    to="/admin"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f97316] text-white text-xs font-bold rounded-full hover:bg-[#ea580c] transition-colors shadow-sm"
                  >
                    <ShieldCheck size={14} /> Admin
                  </Link>
                ) : (
                  <Link
                    to="/account"
                    className="p-2 text-gray-700 hover:text-[#f97316] rounded-full hover:bg-orange-50 transition-colors"
                    title="Account"
                  >
                    <User size={19} />
                  </Link>
                )
              ) : (
                <Link
                  to="/login"
                  className="p-2 text-gray-700 hover:text-[#f97316] rounded-full hover:bg-orange-50 transition-colors"
                  title="Login"
                >
                  <User size={19} />
                </Link>
              )}

              {/* Mobile menu toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-gray-700 hover:text-[#f97316] -mr-1"
              >
                {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>

            </div>

          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-white pt-24 px-6 md:hidden">
          <nav className="flex flex-col gap-4 pt-4 text-base font-bold">
            {navLinks.map(link => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2.5 border-b border-gray-100 text-gray-800 hover:text-[#f97316]"
              >
                {link.name}
              </Link>
            ))}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2.5 border-b border-gray-100 text-[#f97316]"
              >
                Admin Panel
              </Link>
            )}
            {user ? (
              <button
                onClick={() => {
                  logout();
                  setIsMobileMenuOpen(false);
                }}
                className="py-2.5 text-left text-red-600 font-bold"
              >
                Sign Out
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2.5 text-[#f97316] font-bold"
              >
                Sign In / Sign Up
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
