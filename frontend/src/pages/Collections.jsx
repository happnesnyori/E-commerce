import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { api } from '../services/api';

export default function Collections() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await api.products.list();
        const mapped = (data || []).map(p => ({
          ...p,
          images: p.images && p.images.length > 0 ? p.images : [p.image_url].filter(Boolean),
          image: (p.images && p.images.length > 0 ? p.images[0] : p.image_url) || 'https://via.placeholder.com/800?text=No+Image',
          originalPrice: null,
          badge: p.isNew ? 'NEW' : null,
          trending: false,
        }));
        if (!cancelled) setProducts(mapped);
      } catch (err) {
        console.error('Failed to load collections', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const collections = [
    { id: 1, name: "Spring Essentials", description: "Light layers and fresh silhouettes for the season.", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&q=80" },
    { id: 2, name: "Urban Minimal", description: "Clean lines and neutral tones for everyday elegance.", image: "https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?w=1200&q=80" },
    { id: 3, name: "Weekend Relaxed", description: "Effortless comfort for your days off.", image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1200&q=80" },
  ];

  return (
    <div className="pt-24 lg:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="font-serif text-4xl lg:text-5xl mb-4">Collections</h1>
          <p className="text-muted text-lg max-w-xl mx-auto">Curated edits for every occasion.</p>
        </div>

        <div className="space-y-24">
          {collections.map(collection => (
            <div key={collection.id}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center mb-10">
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={collection.image} alt={collection.name} className="w-full h-full object-cover" />
                </div>
                <div className="lg:pl-8">
                  <h2 className="font-serif text-3xl lg:text-4xl mb-4">{collection.name}</h2>
                  <p className="text-muted text-lg mb-6">{collection.description}</p>
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-2 text-sm font-semibold tracking-wider uppercase border-b-2 border-primary pb-1 hover:text-accent hover:border-accent transition-colors"
                  >
                    Shop Collection <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
              {loading ? (
                <p className="text-center text-muted">Loading products...</p>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                  {products.slice(0, 4).map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
