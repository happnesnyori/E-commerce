import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useWishlist } from '../context/WishlistContext';
import { products as mockProducts } from '../data/products';

export default function Wishlist() {
  const { wishlist } = useWishlist();
  const wishlistProducts = mockProducts.filter(p => wishlist.includes(p.id));

  return (
    <div className="pt-24 lg:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl lg:text-5xl mb-4">Wishlist</h1>
        <p className="text-muted mb-10">{wishlistProducts.length} item{wishlistProducts.length !== 1 ? 's' : ''} saved</p>

        {wishlistProducts.length === 0 ? (
          <div className="text-center py-20">
            <Heart size={64} className="mx-auto text-border mb-6" />
            <h2 className="font-serif text-2xl mb-4">Your wishlist is empty</h2>
            <p className="text-muted mb-8">Save your favorite pieces to view them here.</p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-3 bg-primary text-white px-8 py-4 text-sm font-semibold tracking-wider uppercase hover:bg-accent transition-colors"
            >
              Explore Collection
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {wishlistProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
