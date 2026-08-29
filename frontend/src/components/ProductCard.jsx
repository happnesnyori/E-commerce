import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Check } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { normalizeImage } from '../services/api';

export default function ProductCard({ product }) {
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const inWishlist = isInWishlist(product.id);

  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, product.color || 'Default', product.size || 'Standard', 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const formatPrice = (val) => {
    const num = Number(val || 0);
    if (num < 1000) {
      return `TZS ${(num * 2500).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `TZS ${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const imageUrl = imageError ? 'https://via.placeholder.com/400?text=No+Image' : (product.image || normalizeImage(product.image_url));

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden">
      
      {/* Image Area */}
      <Link to={`/product/${product.id}`} className="block relative overflow-hidden bg-[#f8fafc]">
        
        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
          {product.badge === 'NEW' && (
            <span className="badge badge-new">New</span>
          )}
          {discount > 0 && (
            <span className="badge badge-sale">-{discount}%</span>
          )}
          {product.trending && (
            <span className="badge badge-accent">Best Seller</span>
          )}
        </div>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all bg-white/90 backdrop-blur-sm shadow-sm border border-gray-100 hover:scale-110 ${
            inWishlist ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
          }`}
          title={inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          <Heart size={16} fill={inWishlist ? 'currentColor' : 'none'} />
        </button>

        {/* Product Image */}
        <div className="aspect-square p-4">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            onError={() => setImageError(true)}
          />
        </div>
      </Link>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <Link to={`/product/${product.id}`} className="block flex-1">
          <h3 className="font-bold text-sm text-[#111827] leading-snug line-clamp-1 group-hover:text-[#f97316] transition-colors mb-1">
            {product.name}
          </h3>
          <p className="text-xs text-[#64748b] line-clamp-1 mb-2">
            {product.category || 'Clothing'}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-[#f97316] font-extrabold text-sm">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-[#94a3b8] line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
        </Link>

        {/* Add to Cart Button */}
        <button
          type="button"
          onClick={handleAddToCart}
          className="mt-3 w-full py-2.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 shadow-sm"
        >
          {added ? (
            <>
              <Check size={14} />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingCart size={14} />
              <span>Add to Cart</span>
            </>
          )}
        </button>
      </div>

    </div>
  );
}
