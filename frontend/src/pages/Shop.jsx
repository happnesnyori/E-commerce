import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, ChevronDown } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { api } from '../services/api';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState('newest');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const categoryFilter = searchParams.get('category') || '';
  const filterType = searchParams.get('filter') || '';

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [prods, cats] = await Promise.all([
          api.products.list(),
          api.products.categories(),
        ]);
        if (!cancelled) {
          const mapped = (prods || []).map(p => ({
            ...p,
            images: p.images && p.images.length > 0 ? p.images : [p.image_url].filter(Boolean),
            image: (p.images && p.images.length > 0 ? p.images[0] : p.image_url) || 'https://via.placeholder.com/800?text=No+Image',
            originalPrice: null,
            badge: p.isNew ? 'NEW' : null,
            trending: false,
          }));
          setProducts(mapped);
          setCategories(cats || []);
        }
      } catch (err) {
        console.error('Failed to load shop data', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (categoryFilter) {
      result = result.filter(p => p.category === categoryFilter || p.name.toLowerCase().includes(categoryFilter.toLowerCase()));
    }
    if (filterType === 'new') {
      result = result.filter(p => p.badge === 'NEW');
    } else if (filterType === 'sale') {
      result = result.filter(p => p.originalPrice && p.originalPrice > p.price);
    }

    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'popular':
        result.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
        break;
      default:
        break;
    }

    return result;
  }, [products, categoryFilter, filterType, sortBy]);

  const pageTitle = filterType === 'new' ? 'New Arrivals' : filterType === 'sale' ? 'Sale' : categoryFilter || 'Shop All';

  return (
    <div className="pt-24 lg:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="font-serif text-4xl lg:text-5xl font-bold mb-4">{pageTitle}</h1>
          <p className="text-muted">{loading ? '...' : `${filteredProducts.length} products`}</p>
        </div>

        <div className="flex items-center justify-between gap-4 mb-8 pb-6 border-b border-border">
          <div className="hidden lg:flex items-center gap-6">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSearchParams({ category: cat })}
                className={`text-sm ${categoryFilter === cat ? 'text-accent font-medium' : 'text-muted hover:text-primary'}`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none bg-transparent border border-border px-4 py-2 pr-8 text-sm focus:outline-none focus:border-primary"
            >
              <option value="newest">Newest</option>
              <option value="popular">Most Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
            <ChevronDown size={16} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-muted" />
          </div>
        </div>

        {loading ? (
          <p className="text-center text-muted py-20">Loading products...</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {!loading && filteredProducts.length === 0 && (
          <div className="text-center py-20">
            <p className="text-muted text-lg">No products found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
