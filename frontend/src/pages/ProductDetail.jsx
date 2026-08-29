import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, ChevronRight, Truck, RotateCcw, Shield, ChevronDown } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import { products as mockProducts } from '../data/products';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');

  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const data = await api.products.detail(id);
        if (!cancelled) {
          const enriched = {
            ...data,
            images: data.images && data.images.length > 0 ? data.images : [data.image_url].filter(Boolean),
            image: (data.images && data.images.length > 0 ? data.images[0] : data.image_url) || 'https://via.placeholder.com/800?text=No+Image',
            colors: data.color ? [data.color] : [],
            sizes: data.size ? data.size.split(',').map(s => s.trim()) : [],
            rating: 4,
            reviews: 0,
            badge: null,
            details: [data.description || ''],
            isNew: false,
            trending: false,
            discount: 0,
            originalPrice: null,
          };
          setProduct(enriched);
          if (enriched.colors.length > 0) setSelectedColor(enriched.colors[0]);
        }
      } catch (err) {
        const fallback = mockProducts.find(p => p.id === parseInt(id));
        if (!cancelled && fallback) setProduct(fallback);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    if (!product) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await api.products.list({ category: product.category });
        const mapped = (data || [])
          .filter(p => p.id !== product.id)
          .slice(0, 4)
          .map(p => ({
            ...p,
            images: p.images && p.images.length > 0 ? p.images : [p.image_url].filter(Boolean),
            image: (p.images && p.images.length > 0 ? p.images[0] : p.image_url) || 'https://via.placeholder.com/800?text=No+Image',
            originalPrice: null,
            badge: p.isNew ? 'NEW' : null,
            trending: false,
          }));
        if (!cancelled) setRelatedProducts(mapped);
      } catch (_) {
        const related = mockProducts.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
        if (!cancelled) setRelatedProducts(related);
      }
    })();
    return () => { cancelled = true; };
  }, [product]);

  if (loading) {
    return <div className="pt-32 text-center text-muted">Loading...</div>;
  }

  if (!product) {
    return (
      <div className="pt-32 text-center">
        <h1 className="font-serif text-4xl mb-4">Product Not Found</h1>
        <Link to="/shop" className="text-accent underline">Back to Shop</Link>
      </div>
    );
  }

  const inWishlist = isInWishlist(product.id);

  const handleAddToCart = () => {
    if (!selectedSize && product.sizes.length > 0) return alert('Please select a size');
    addToCart(product, selectedColor || product.colors[0] || 'Default', selectedSize || product.sizes[0] || 'One Size', 1);
    alert('Added to bag!');
  };

  return (
    <div className="pt-24 lg:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-2 text-sm text-muted mb-8">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight size={14} />
          <Link to="/shop" className="hover:text-primary">Shop</Link>
          <ChevronRight size={14} />
          <span className="text-primary">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">
          <div className="space-y-3">
            <div className="aspect-square overflow-hidden bg-gray-100">
              <img
                src={product.images[selectedImage] || product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex gap-2">
              {product.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`w-16 h-16 overflow-hidden border-2 transition-colors ${selectedImage === index ? 'border-primary' : 'border-transparent'
                    }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:sticky lg:top-32">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-sm tracking-widest uppercase text-muted mb-2">{product.category}</p>
                <h1 className="font-serif text-3xl lg:text-4xl mb-2">{product.name}</h1>
              </div>
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`p-3 border rounded-full transition-colors ${inWishlist ? 'bg-accent text-white border-accent' : 'border-border hover:border-accent hover:text-accent'
                  }`}
              >
                <Heart size={20} fill={inWishlist ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl font-semibold">${Number(product.price)}</span>
              {product.originalPrice && (
                <span className="text-lg text-muted line-through">${Number(product.originalPrice)}</span>
              )}
              {product.discount && (
                <span className="text-sm text-accent font-medium">Save {product.discount}%</span>
              )}
            </div>

            <div className="space-y-5 mb-6">
              {product.colors.length > 0 && (
                <div>
                  <label className="block text-sm font-medium mb-2">Color: <span className="text-muted font-normal">{selectedColor || product.colors[0]}</span></label>
                  <div className="relative">
                    <select
                      value={selectedColor}
                      onChange={(e) => setSelectedColor(e.target.value)}
                      className="w-full appearance-none bg-gray-50 border border-gray-200 text-sm text-gray-700 rounded-lg px-3 py-2.5 pr-8 focus:outline-none focus:border-primary"
                    >
                      {product.colors.map(color => (
                        <option key={color} value={color}>{color}</option>
                      ))}
                    </select>
                    <ChevronDown size={16} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              )}

              {product.sizes.length > 0 && (
                <div>
                  <label className="block text-sm font-medium mb-2">Size</label>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map(size => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`w-12 h-12 border text-sm font-medium transition-colors ${selectedSize === size ? 'border-primary bg-primary text-white' : 'border-border hover:border-primary'
                          }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 mb-6">
              <button
                onClick={handleAddToCart}
                className="flex-1 bg-primary text-white py-3 text-sm font-semibold tracking-wider uppercase hover:bg-accent transition-colors"
              >
                Add to Bag
              </button>
              <button className="flex-1 border border-primary text-primary py-3 text-sm font-semibold tracking-wider uppercase hover:bg-primary hover:text-white transition-colors">
                Buy Now
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 py-5 border-t border-b border-border mb-6">
              <div className="text-center">
                <Truck size={24} className="mx-auto mb-2 text-muted" />
                <p className="text-xs text-muted">Free shipping on orders over $150</p>
              </div>
              <div className="text-center">
                <RotateCcw size={24} className="mx-auto mb-2 text-muted" />
                <p className="text-xs text-muted">30-day free returns</p>
              </div>
              <div className="text-center">
                <Shield size={24} className="mx-auto mb-2 text-muted" />
                <p className="text-xs text-muted">2-year warranty</p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-sm tracking-wider uppercase">Product Details</h3>
              <ul className="space-y-2">
                {product.details.map((detail, i) => (
                  <li key={i} className="text-sm text-muted flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-accent rounded-full" />
                    {detail}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-16">
            <h2 className="font-serif text-3xl mb-8 text-center">You May Also Like</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
              {relatedProducts.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
