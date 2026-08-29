import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  ArrowUp
} from 'lucide-react';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#111827] text-gray-300 relative font-sans">
      
      {/* Main Footer Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          
          {/* Column 1: About */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm tracking-wider uppercase text-white">
              ABOUT ELEGANCE
            </h3>
            <div className="w-8 h-0.5 bg-[#f97316] rounded-full" />
            <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
              Your trusted online fashion store. We bring you stylish, comfortable, and quality clothing for every occasion.
            </p>
            
            {/* Social Icons */}
            <div className="flex items-center gap-2.5 pt-2">
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-gray-800/80 hover:bg-[#f97316] text-gray-300 hover:text-white flex items-center justify-center transition-colors shadow-sm"
                title="Facebook"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.5 5H18V0h-3.808C10.597 0 9 1.582 9 4.615V8z" />
                </svg>
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-gray-800/80 hover:bg-[#f97316] text-gray-300 hover:text-white flex items-center justify-center transition-colors shadow-sm"
                title="Twitter"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                </svg>
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-gray-800/80 hover:bg-[#f97316] text-gray-300 hover:text-white flex items-center justify-center transition-colors shadow-sm"
                title="LinkedIn"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M4.98 3.5c0 1.381-1.11 2.5-2.48 2.5s-2.48-1.119-2.48-2.5c0-1.38 1.11-2.5 2.48-2.5s2.48 1.12 2.48 2.5zm.02 4.5h-5v16h5v-16zm7.982 0h-4.968v16h4.969v-8.399c0-4.67 6.029-5.052 6.029 0v8.399h4.988v-10.131c0-7.88-8.922-7.593-11.018-3.714v-2.155z" />
                </svg>
              </a>
              <a
                href="https://wa.me/255715713930"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-gray-800/80 hover:bg-[#f97316] text-gray-300 hover:text-white flex items-center justify-center transition-colors shadow-sm"
                title="WhatsApp"
              >
                <MessageCircle size={15} />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm tracking-wider uppercase text-white">
              QUICK LINKS
            </h3>
            <div className="w-8 h-0.5 bg-[#f97316] rounded-full" />
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/" className="text-gray-400 hover:text-[#f97316] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/shop" className="text-gray-400 hover:text-[#f97316] transition-colors">
                  Products
                </Link>
              </li>
              <li>
                <Link to="/who-we-are" className="text-gray-400 hover:text-[#f97316] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact-us" className="text-gray-400 hover:text-[#f97316] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="text-gray-400 hover:text-[#f97316] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-conditions" className="text-gray-400 hover:text-[#f97316] transition-colors">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Categories */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm tracking-wider uppercase text-white">
              CATEGORIES
            </h3>
            <div className="w-8 h-0.5 bg-[#f97316] rounded-full" />
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/shop?category=Pants" className="text-gray-400 hover:text-[#f97316] transition-colors">
                  Pants
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Trousers" className="text-gray-400 hover:text-[#f97316] transition-colors">
                  Trousers
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Shirts" className="text-gray-400 hover:text-[#f97316] transition-colors">
                  Shirts
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Dresses" className="text-gray-400 hover:text-[#f97316] transition-colors">
                  Dresses
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Hoodies" className="text-gray-400 hover:text-[#f97316] transition-colors">
                  Hoodies
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Jackets" className="text-gray-400 hover:text-[#f97316] transition-colors">
                  Jackets
                </Link>
              </li>
              <li className="pt-1">
                <Link to="/shop" className="text-[#f97316] font-semibold hover:underline flex items-center gap-1">
                  View All Categories →
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Us */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm tracking-wider uppercase text-white">
              CONTACT US
            </h3>
            <div className="w-8 h-0.5 bg-[#f97316] rounded-full" />
            <ul className="space-y-3 text-xs text-gray-400">
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="text-[#f97316] shrink-0 mt-0.5" />
                <span>Dar es Salaam, Tanzania</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={15} className="text-[#f97316] shrink-0" />
                <span>+255 715 713 930</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={15} className="text-[#f97316] shrink-0" />
                <span>hello@elanstore.co.tz</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle size={15} className="text-[#f97316] shrink-0" />
                <a href="https://wa.me/255715713930" target="_blank" rel="noreferrer" className="hover:text-[#f97316] transition-colors">
                  Chat on WhatsApp
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Sub-Footer */}
        <div className="border-t border-gray-800/80 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© 2025 ELEGANCE. All rights reserved.</p>
          
          

        </div>
      </div>

      {/* Floating Scroll-to-Top Button */}
      <button
        type="button"
        onClick={scrollToTop}
        className="fixed bottom-6 right-6 z-40 w-11 h-11 rounded-full bg-[#f97316] text-white flex items-center justify-center hover:bg-[#ea580c] shadow-xl hover:scale-110 transition-all"
        title="Back to Top"
      >
        <ArrowUp size={20} />
      </button>

    </footer>
  );
}
