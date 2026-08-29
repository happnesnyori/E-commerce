import { useState } from 'react';
import { X, Pencil, Package, Tag, Calendar, DollarSign, Layers } from 'lucide-react';
import { normalizeImage } from '../../services/api';

export default function ProductViewModal({ isOpen, onClose, product, onEdit }) {
  const [selectedImage, setSelectedImage] = useState(0);

  if (!isOpen || !product) return null;

  const images = (product.images && product.images.length > 0)
    ? product.images
    : [normalizeImage(product.image_url)];

  const currentImage = images[selectedImage] || images[0];

  const stockBadge = () => {
    if (product.stock === 0) {
      return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 border border-red-200">Out of Stock (0)</span>;
    }
    if (product.stock <= 5) {
      return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 border border-amber-200">Low Stock ({product.stock})</span>;
    }
    return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">In Stock ({product.stock})</span>;
  };

  const sizes = product.size ? product.size.split(',').map(s => s.trim()).filter(Boolean) : [];
  const colors = product.color ? product.color.split(',').map(c => c.trim()).filter(Boolean) : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-none sm:rounded-xl shadow-2xl border border-border flex flex-col max-h-[90vh] overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-bold bg-gray-200 text-gray-700 px-2 py-0.5 rounded">
              #{product.id}
            </span>
            <h2 className="font-serif text-xl font-bold text-gray-900 truncate">
              {product.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Left: Images */}
            <div className="space-y-3">
              <div className="aspect-3/4 rounded-lg overflow-hidden bg-gray-100 border border-border shadow-xs">
                <img
                  src={currentImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`relative shrink-0 w-14 h-18 rounded border overflow-hidden transition-all ${
                        selectedImage === idx
                          ? 'border-primary ring-2 ring-primary/30'
                          : 'border-border opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="thumb" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Info */}
            <div className="space-y-4 text-sm">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs uppercase tracking-wider text-muted font-medium">Category</span>
                  {stockBadge()}
                </div>
                <p className="text-base font-semibold text-gray-900">{product.category || 'Uncategorized'}</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg border border-border space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted">Price:</span>
                  <span className="text-xl font-bold text-gray-900 font-serif">
                    ${Number(product.price)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted">Stock Quantity:</span>
                  <span className="font-semibold text-gray-800">{product.stock} units</span>
                </div>
                {product.created_at && (
                  <div className="flex justify-between items-center text-xs text-muted pt-2 border-t border-gray-200">
                    <span>Added on:</span>
                    <span>{new Date(product.created_at).toLocaleDateString()}</span>
                  </div>
                )}
              </div>

              {/* Sizes */}
              <div>
                <span className="text-xs uppercase tracking-wider text-muted font-medium block mb-1.5">
                  Available Sizes
                </span>
                {sizes.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {sizes.map(s => (
                      <span key={s} className="px-2.5 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded border border-border">
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted italic">No sizes specified</p>
                )}
              </div>

              {/* Colors */}
              <div>
                <span className="text-xs uppercase tracking-wider text-muted font-medium block mb-1.5">
                  Available Colors
                </span>
                {colors.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {colors.map(c => (
                      <span key={c} className="px-2.5 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded border border-border">
                        {c}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted italic">No colors specified</p>
                )}
              </div>

              {/* Description */}
              <div>
                <span className="text-xs uppercase tracking-wider text-muted font-medium block mb-1">
                  Description
                </span>
                <p className="text-xs text-gray-600 leading-relaxed bg-gray-50/50 p-3 rounded border border-border">
                  {product.description || 'No description provided.'}
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border bg-gray-50/50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border border-border rounded-md hover:bg-gray-100 transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit?.(product);
            }}
            className="px-5 py-2 text-sm font-medium text-white bg-primary hover:bg-accent rounded-md shadow-xs transition-colors flex items-center gap-2"
          >
            <Pencil size={16} /> Edit This Product
          </button>
        </div>

      </div>
    </div>
  );
}
