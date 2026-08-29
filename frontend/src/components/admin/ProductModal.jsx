import { useState, useEffect, useRef } from 'react';
import { X, Upload, Plus, Trash2, Check, AlertCircle } from 'lucide-react';
import { api, normalizeImage } from '../../services/api';

const PRESET_SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', 'One Size'];
const PRESET_COLORS = ['Black', 'White', 'Beige', 'Navy', 'Grey', 'Brown', 'Olive', 'Burgundy', 'Emerald'];

export default function ProductModal({ isOpen, onClose, onSaved, product = null, existingCategories = [] }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [isNewCategory, setIsNewCategory] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [customSizeInput, setCustomSizeInput] = useState('');
  const [selectedColors, setSelectedColors] = useState([]);
  const [customColorInput, setCustomColorInput] = useState('');
  const [stock, setStock] = useState('');

  // Primary image
  const [imageMode, setImageMode] = useState('file'); // 'file' | 'url'
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // Gallery images
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [existingGallery, setExistingGallery] = useState([]);
  const [deleteImageIds, setDeleteImageIds] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    if (product) {
      // Edit Mode
      setName(product.name || '');
      setDescription(product.description || '');
      setPrice(product.price != null ? String(product.price) : '');
      setStock(product.stock != null ? String(product.stock) : '0');

      if (product.category) {
        if (existingCategories.includes(product.category)) {
          setCategory(product.category);
          setIsNewCategory(false);
        } else {
          setCategory('__custom__');
          setCustomCategory(product.category);
          setIsNewCategory(true);
        }
      } else {
        setCategory('');
        setIsNewCategory(false);
      }

      // Parse sizes
      if (product.size) {
        const sizes = product.size.split(',').map(s => s.trim()).filter(Boolean);
        setSelectedSizes(sizes);
      } else {
        setSelectedSizes([]);
      }

      // Parse colors
      if (product.color) {
        const colors = product.color.split(',').map(c => c.trim()).filter(Boolean);
        setSelectedColors(colors);
      } else {
        setSelectedColors([]);
      }

      // Primary image
      if (product.image_url) {
        if (product.image_url.startsWith('http://') || product.image_url.startsWith('https://')) {
          setImageMode('url');
          setImageUrl(product.image_url);
          setImagePreview(product.image_url);
        } else {
          setImageMode('file');
          setImageUrl('');
          setImagePreview(normalizeImage(product.image_url));
        }
      } else {
        setImageMode('file');
        setImagePreview('');
        setImageUrl('');
      }

      setImageFile(null);
      setGalleryFiles([]);
      setGalleryPreviews([]);
      setExistingGallery(product.gallery || []);
      setDeleteImageIds([]);
    } else {
      // Create Mode
      setName('');
      setDescription('');
      setPrice('');
      setStock('10');
      setCategory(existingCategories[0] || '');
      setCustomCategory('');
      setIsNewCategory(false);
      setSelectedSizes(['S', 'M', 'L']);
      setSelectedColors([]);
      setImageMode('file');
      setImageFile(null);
      setImagePreview('');
      setImageUrl('');
      setGalleryFiles([]);
      setGalleryPreviews([]);
      setExistingGallery([]);
      setDeleteImageIds([]);
    }
    setError('');
  }, [isOpen, product, existingCategories]);

  if (!isOpen) return null;

  const handleCategoryChange = (val) => {
    if (val === '__custom__') {
      setIsNewCategory(true);
      setCategory('__custom__');
    } else {
      setIsNewCategory(false);
      setCategory(val);
    }
  };

  const toggleSize = (size) => {
    if (selectedSizes.includes(size)) {
      setSelectedSizes(selectedSizes.filter(s => s !== size));
    } else {
      setSelectedSizes([...selectedSizes, size]);
    }
  };

  const addCustomSize = () => {
    const trimmed = customSizeInput.trim();
    if (trimmed && !selectedSizes.includes(trimmed)) {
      setSelectedSizes([...selectedSizes, trimmed]);
      setCustomSizeInput('');
    }
  };

  const toggleColor = (color) => {
    if (selectedColors.includes(color)) {
      setSelectedColors(selectedColors.filter(c => c !== color));
    } else {
      setSelectedColors([...selectedColors, color]);
    }
  };

  const addCustomColor = () => {
    const trimmed = customColorInput.trim();
    if (trimmed && !selectedColors.includes(trimmed)) {
      setSelectedColors([...selectedColors, trimmed]);
      setCustomColorInput('');
    }
  };

  const handlePrimaryFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleGalleryFilesSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setGalleryFiles(prev => [...prev, ...files]);
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setGalleryPreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removeGalleryFile = (index) => {
    setGalleryFiles(prev => prev.filter((_, i) => i !== index));
    setGalleryPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingGalleryImage = (id) => {
    setDeleteImageIds(prev => [...prev, id]);
    setExistingGallery(prev => prev.filter(img => img.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Product name is required.');
      return;
    }

    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Please enter a valid non-negative price.');
      return;
    }

    const parsedStock = parseInt(stock, 10);
    if (isNaN(parsedStock) || parsedStock < 0) {
      setError('Please enter a valid non-negative stock quantity.');
      return;
    }

    const finalCategory = isNewCategory ? customCategory.trim() : category;

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('description', description.trim());
      formData.append('price', String(parsedPrice));
      formData.append('category', finalCategory);
      formData.append('size', selectedSizes.join(', '));
      formData.append('color', selectedColors.join(', '));
      formData.append('stock', String(parsedStock));

      if (imageMode === 'file' && imageFile) {
        formData.append('image', imageFile);
      } else if (imageMode === 'url' && imageUrl.trim()) {
        formData.append('image_url', imageUrl.trim());
      }

      // Add gallery images
      galleryFiles.forEach(file => {
        formData.append('gallery_images', file);
      });

      if (deleteImageIds.length > 0) {
        formData.append('delete_image_ids', JSON.stringify(deleteImageIds));
      }

      if (product) {
        await api.admin.updateProduct(product.id, formData);
      } else {
        await api.admin.createProduct(formData);
      }

      onSaved?.();
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white w-full max-w-3xl rounded-none sm:rounded-xl shadow-2xl border border-border flex flex-col max-h-[92vh] overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-gray-50/50">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-gray-900">
              {product ? 'Edit Product' : 'Add New Product'}
            </h2>
            <p className="text-xs text-muted mt-0.5">
              {product ? `Editing product ID #${product.id}` : 'Fill in the details below to publish a product.'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
              <AlertCircle size={18} className="shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Basic Info */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Basic Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Classic Silk Button-Down"
                  required
                  className="w-full border border-border px-3.5 py-2.5 text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={category}
                  onChange={e => handleCategoryChange(e.target.value)}
                  className="w-full border border-border px-3.5 py-2.5 text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-all"
                >
                  <option value="">Select Category</option>
                  {existingCategories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                  <option value="__custom__">+ Add New Category</option>
                </select>
                {isNewCategory && (
                  <input
                    type="text"
                    value={customCategory}
                    onChange={e => setCustomCategory(e.target.value)}
                    placeholder="Type new category name..."
                    className="mt-2 w-full border border-border px-3.5 py-2 text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    required
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Price ($) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    placeholder="0.00"
                    required
                    className="w-full border border-border pl-8 pr-3.5 py-2.5 text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Stock Quantity <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={e => setStock(e.target.value)}
                  placeholder="0"
                  required
                  className="w-full border border-border px-3.5 py-2.5 text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Describe fabric, fit, detailing, and styling suggestions..."
                  className="w-full border border-border p-3.5 text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-y"
                />
              </div>
            </div>
          </div>

          <hr className="border-border" />

          {/* Section 2: Variants (Sizes & Colors) */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Sizes & Colors</h3>
            
            {/* Sizes */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">Available Sizes</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {PRESET_SIZES.map(s => {
                  const isSelected = selectedSizes.includes(s);
                  return (
                    <button
                      type="button"
                      key={s}
                      onClick={() => toggleSize(s)}
                      className={`px-3 py-1.5 text-xs font-medium rounded border transition-all ${
                        isSelected
                          ? 'bg-primary text-white border-primary shadow-xs'
                          : 'bg-white text-gray-700 border-border hover:border-gray-400'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 max-w-xs">
                <input
                  type="text"
                  value={customSizeInput}
                  onChange={e => setCustomSizeInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomSize(); } }}
                  placeholder="Add custom size (e.g. 32W)"
                  className="border border-border px-3 py-1.5 text-xs rounded focus:outline-none focus:border-primary flex-1"
                />
                <button
                  type="button"
                  onClick={addCustomSize}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded border border-border transition-colors"
                >
                  Add
                </button>
              </div>
              {selectedSizes.length > 0 && (
                <p className="text-xs text-muted mt-2">
                  Selected: <span className="text-gray-800 font-medium">{selectedSizes.join(', ')}</span>
                </p>
              )}
            </div>

            {/* Colors */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">Available Colors</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {PRESET_COLORS.map(c => {
                  const isSelected = selectedColors.includes(c);
                  return (
                    <button
                      type="button"
                      key={c}
                      onClick={() => toggleColor(c)}
                      className={`px-3 py-1.5 text-xs font-medium rounded border transition-all ${
                        isSelected
                          ? 'bg-primary text-white border-primary shadow-xs'
                          : 'bg-white text-gray-700 border-border hover:border-gray-400'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 max-w-xs">
                <input
                  type="text"
                  value={customColorInput}
                  onChange={e => setCustomColorInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomColor(); } }}
                  placeholder="Add custom color (e.g. Sky Blue)"
                  className="border border-border px-3 py-1.5 text-xs rounded focus:outline-none focus:border-primary flex-1"
                />
                <button
                  type="button"
                  onClick={addCustomColor}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded border border-border transition-colors"
                >
                  Add
                </button>
              </div>
              {selectedColors.length > 0 && (
                <p className="text-xs text-muted mt-2">
                  Selected: <span className="text-gray-800 font-medium">{selectedColors.join(', ')}</span>
                </p>
              )}
            </div>
          </div>

          <hr className="border-border" />

          {/* Section 3: Images */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Primary Image</h3>
              <div className="flex bg-gray-100 p-0.5 rounded-lg text-xs">
                <button
                  type="button"
                  onClick={() => setImageMode('file')}
                  className={`px-3 py-1 rounded-md font-medium transition-all ${
                    imageMode === 'file' ? 'bg-white shadow-xs text-gray-900' : 'text-muted hover:text-gray-900'
                  }`}
                >
                  Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('url')}
                  className={`px-3 py-1 rounded-md font-medium transition-all ${
                    imageMode === 'url' ? 'bg-white shadow-xs text-gray-900' : 'text-muted hover:text-gray-900'
                  }`}
                >
                  Image URL
                </button>
              </div>
            </div>

            {imageMode === 'file' ? (
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePrimaryFileSelect}
                  accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
                  className="hidden"
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-border hover:border-primary p-6 rounded-lg text-center cursor-pointer transition-colors bg-gray-50/50 hover:bg-gray-50 flex flex-col items-center justify-center gap-2"
                >
                  {imagePreview ? (
                    <div className="relative group">
                      <img
                        src={imagePreview}
                        alt="Primary Preview"
                        className="w-32 h-40 object-cover rounded-md shadow-xs border border-border"
                      />
                      <div className="absolute inset-0 bg-black/40 rounded-md opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-medium">
                        Change Image
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                        <Upload size={22} />
                      </div>
                      <p className="text-sm font-medium text-gray-700">Click to upload primary image</p>
                      <p className="text-xs text-muted">PNG, JPG, JPEG up to 16MB</p>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={e => {
                      setImageUrl(e.target.value);
                      setImagePreview(e.target.value);
                    }}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="flex-1 border border-border px-3.5 py-2.5 text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
                {imageUrl && (
                  <div className="flex items-center gap-3 p-2 bg-gray-50 border border-border rounded-md">
                    <img
                      src={imageUrl}
                      alt="Preview"
                      onError={() => setImagePreview('')}
                      className="w-16 h-20 object-cover rounded border border-border"
                    />
                    <div className="text-xs text-muted truncate">
                      <p className="font-medium text-gray-800">Preview from URL</p>
                      <p className="truncate">{imageUrl}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Additional Gallery Images */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-gray-700">Additional Gallery Images</label>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="flex items-center gap-1 text-xs text-primary font-medium hover:underline"
                >
                  <Plus size={14} /> Add Gallery Photos
                </button>
              </div>

              <input
                type="file"
                ref={galleryInputRef}
                onChange={handleGalleryFilesSelect}
                multiple
                accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
                className="hidden"
              />

              <div className="flex flex-wrap gap-3">
                {/* Existing Database Gallery Images */}
                {existingGallery.map(img => (
                  <div key={img.id} className="relative group w-20 h-24 rounded border border-border overflow-hidden bg-gray-100">
                    <img
                      src={normalizeImage(img.image_url)}
                      alt="Gallery"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeExistingGalleryImage(img.id)}
                      className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}

                {/* New Upload Previews */}
                {galleryPreviews.map((preview, idx) => (
                  <div key={idx} className="relative group w-20 h-24 rounded border border-border overflow-hidden bg-gray-100">
                    <img
                      src={preview}
                      alt="New Gallery Preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeGalleryFile(idx)}
                      className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
                    >
                      <Trash2 size={12} />
                    </button>
                    <span className="absolute bottom-0 inset-x-0 bg-primary/80 text-white text-[9px] text-center py-0.5">
                      New
                    </span>
                  </div>
                ))}

                {existingGallery.length === 0 && galleryPreviews.length === 0 && (
                  <p className="text-xs text-muted italic">No additional gallery images added.</p>
                )}
              </div>
            </div>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-border bg-gray-50/50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border border-border rounded-md hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-6 py-2 text-sm font-medium text-white bg-primary hover:bg-accent rounded-md shadow-xs transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Check size={16} />
                <span>{product ? 'Update Product' : 'Create Product'}</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
