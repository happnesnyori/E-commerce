import { Search, X } from 'lucide-react';
import { useSearch } from '../context/SearchContext';
import { products } from '../data/products';

export default function SearchOverlay() {
  const { isSearchOpen, closeSearch, searchQuery, setSearchQuery } = useSearch();

  if (!isSearchOpen) return null;

  const filteredProducts = searchQuery
    ? products.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <div className="fixed inset-0 z-[60] bg-white">
      <div className="max-w-3xl mx-auto px-4 pt-24 pb-12">
        <div className="flex items-center gap-4 mb-8">
          <Search size={24} className="text-muted flex-shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for products, styles and collections..."
            className="flex-1 text-xl border-b-2 border-border pb-3 focus:outline-none focus:border-primary bg-transparent"
            autoFocus
          />
          <button onClick={closeSearch} className="p-2 hover:text-accent transition-colors">
            <X size={24} />
          </button>
        </div>

        {searchQuery && (
          <div className="mt-8">
            <h3 className="text-xs font-semibold tracking-widest uppercase text-muted mb-6">
              {filteredProducts.length} result{filteredProducts.length !== 1 ? 's' : ''} for "{searchQuery}"
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {filteredProducts.map(product => (
                <div key={product.id} className="group cursor-pointer">
                  <div className="aspect-[3/4] overflow-hidden bg-gray-100 mb-3">
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <h4 className="text-sm font-medium">{product.name}</h4>
                  <p className="text-sm text-muted">${product.price}</p>
                </div>
              ))}
            </div>
            {filteredProducts.length === 0 && (
              <p className="text-muted text-center py-12">No products found. Try a different search term.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
