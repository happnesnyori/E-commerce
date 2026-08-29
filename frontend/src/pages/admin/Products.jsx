import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Eye,
  RefreshCw,
  SlidersHorizontal,
  ChevronDown,
  AlertCircle,
  CheckCircle2,
  Package,
  Layers,
  ArrowUpDown,
  CheckSquare,
  Square,
  Minus
} from 'lucide-react';
import { api, normalizeImage } from '../../services/api';
import ProductModal from '../../components/admin/ProductModal';
import ProductViewModal from '../../components/admin/ProductViewModal';
import DeleteConfirmModal from '../../components/admin/DeleteConfirmModal';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('all'); // all, in_stock, low_stock, out_of_stock
  const [sortBy, setSortBy] = useState('newest');

  // Selection for bulk actions
  const [selectedIds, setSelectedIds] = useState([]);

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingProduct, setViewingProduct] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [isBulkDelete, setIsBulkDelete] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Stock updating state tracking (product_id -> boolean)
  const [stockUpdatingId, setStockUpdatingId] = useState(null);

  // Toast feedback
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(prev => (prev?.message === message ? null : prev));
    }, 4000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        api.admin.listProducts({
          search,
          category: categoryFilter,
          stock_status: stockFilter !== 'all' ? stockFilter : '',
          sort_by: sortBy,
        }),
        api.products.categories(),
      ]);
      setProducts(prods || []);
      setCategories(cats || []);
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, stockFilter, sortBy]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Bulk selection helpers
  const isAllSelected = products.length > 0 && selectedIds.length === products.length;
  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(products.map(p => p.id));
    }
  };

  const toggleSelectOne = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(item => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Stock adjust (+ / -)
  const handleStockDelta = async (productId, delta) => {
    setStockUpdatingId(productId);
    try {
      const res = await api.admin.adjustStockDelta(productId, delta);
      setProducts(prev =>
        prev.map(p => (p.id === productId ? { ...p, stock: res.stock } : p))
      );
      showToast(`Stock updated to ${res.stock}`);
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to update stock', 'error');
    } finally {
      setStockUpdatingId(null);
    }
  };

  // Delete Handlers
  const handleOpenSingleDelete = (product) => {
    setProductToDelete(product);
    setIsBulkDelete(false);
    setIsDeleteModalOpen(true);
  };

  const handleOpenBulkDelete = () => {
    if (selectedIds.length === 0) return;
    setProductToDelete(null);
    setIsBulkDelete(true);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    setDeleteLoading(true);
    try {
      if (isBulkDelete) {
        await api.admin.bulkDeleteProducts(selectedIds);
        showToast(`Successfully deleted ${selectedIds.length} products`);
        setSelectedIds([]);
      } else if (productToDelete) {
        await api.admin.deleteProduct(productToDelete.id);
        showToast(`Product "${productToDelete.name}" deleted`);
      }
      setIsDeleteModalOpen(false);
      setProductToDelete(null);
      loadData();
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Delete operation failed', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  // Stats calculation
  const stats = useMemo(() => {
    const total = products.length;
    const lowStock = products.filter(p => p.stock > 0 && p.stock <= 5).length;
    const outOfStock = products.filter(p => p.stock === 0).length;
    const inStock = products.filter(p => p.stock > 5).length;
    return { total, lowStock, outOfStock, inStock };
  }, [products]);

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 animate-in slide-in-from-top-4 duration-300">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-red-50 text-red-800 border-red-200'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle size={18} className="text-red-600 shrink-0" />
            ) : (
              <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-gray-900">
            Product Management
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Manage your store catalog, monitor inventory levels, edit variants and media.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadData()}
            className="p-2.5 border border-border rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            title="Refresh list"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>

          <button
            onClick={() => {
              setEditingProduct(null);
              setIsFormModalOpen(true);
            }}
            className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 text-sm font-medium rounded-lg hover:bg-accent shadow-xs transition-colors"
          >
            <Plus size={18} /> Add New Product
          </button>
        </div>
      </div>

      {/* Quick Status Stats Chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => setStockFilter('all')}
          className={`p-4 rounded-xl border text-left transition-all ${
            stockFilter === 'all'
              ? 'bg-primary/5 border-primary ring-1 ring-primary/20 shadow-xs'
              : 'bg-white border-border hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-muted font-medium mb-1">
            <span>All Catalog</span>
            <Package size={16} />
          </div>
          <p className="text-2xl font-bold text-gray-900">{products.length}</p>
        </button>

        <button
          onClick={() => setStockFilter('in_stock')}
          className={`p-4 rounded-xl border text-left transition-all ${
            stockFilter === 'in_stock'
              ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-500/20 shadow-xs'
              : 'bg-white border-border hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-emerald-700 font-medium mb-1">
            <span>In Stock</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-emerald-900">{stats.inStock}</p>
        </button>

        <button
          onClick={() => setStockFilter('low_stock')}
          className={`p-4 rounded-xl border text-left transition-all ${
            stockFilter === 'low_stock'
              ? 'bg-amber-50 border-amber-500 ring-1 ring-amber-500/20 shadow-xs'
              : 'bg-white border-border hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-amber-700 font-medium mb-1">
            <span>Low Stock (≤ 5)</span>
            <span className="w-2 h-2 rounded-full bg-amber-500" />
          </div>
          <p className="text-2xl font-bold text-amber-900">{stats.lowStock}</p>
        </button>

        <button
          onClick={() => setStockFilter('out_of_stock')}
          className={`p-4 rounded-xl border text-left transition-all ${
            stockFilter === 'out_of_stock'
              ? 'bg-red-50 border-red-500 ring-1 ring-red-500/20 shadow-xs'
              : 'bg-white border-border hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-red-700 font-medium mb-1">
            <span>Out of Stock</span>
            <span className="w-2 h-2 rounded-full bg-red-500" />
          </div>
          <p className="text-2xl font-bold text-red-900">{stats.outOfStock}</p>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-border shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* Search Box */}
          <div className="relative lg:col-span-2">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by title, description, or tag..."
              className="w-full border border-border pl-10 pr-4 py-2 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="w-full appearance-none border border-border px-3.5 py-2 pr-8 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-all"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted" />
          </div>

          {/* Sort Option */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="w-full appearance-none border border-border px-3.5 py-2 pr-8 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-all"
            >
              <option value="newest">Newest First</option>
              <option value="name_asc">Name: A to Z</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="stock_asc">Stock: Low to High</option>
              <option value="stock_desc">Stock: High to Low</option>
            </select>
            <ArrowUpDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted" />
          </div>

        </div>

        {/* Bulk Action Bar (Visible when items selected) */}
        {selectedIds.length > 0 && (
          <div className="flex items-center justify-between p-3 bg-primary/5 border border-primary/20 rounded-lg animate-in fade-in duration-200">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-primary">
                {selectedIds.length} of {products.length} selected
              </span>
              <button
                onClick={() => setSelectedIds([])}
                className="text-xs text-muted hover:underline"
              >
                Clear Selection
              </button>
            </div>
            <button
              onClick={handleOpenBulkDelete}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded shadow-xs transition-colors"
            >
              <Trash2 size={14} /> Delete Selected ({selectedIds.length})
            </button>
          </div>
        )}
      </div>

      {/* Main Table */}
      <div className="bg-white border border-border rounded-xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-muted">
            <RefreshCw size={28} className="animate-spin mx-auto mb-3 text-primary" />
            <p className="text-sm">Loading product catalog...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="p-16 text-center">
            <Package size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-serif font-bold text-gray-800 mb-1">No products found</h3>
            <p className="text-sm text-muted mb-6 max-w-sm mx-auto">
              {search || categoryFilter || stockFilter !== 'all'
                ? 'Try adjusting your search terms or filters.'
                : 'Get started by creating your first product.'}
            </p>
            {search || categoryFilter || stockFilter !== 'all' ? (
              <button
                onClick={() => {
                  setSearch('');
                  setCategoryFilter('');
                  setStockFilter('all');
                }}
                className="px-4 py-2 border border-border text-sm font-medium rounded-lg hover:bg-gray-100 transition-colors"
              >
                Reset All Filters
              </button>
            ) : (
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setIsFormModalOpen(true);
                }}
                className="px-5 py-2.5 bg-primary text-white text-sm font-medium rounded-lg hover:bg-accent transition-colors"
              >
                <Plus size={16} className="inline mr-1" /> Add Product
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 border-b border-border text-xs uppercase tracking-wider text-muted font-semibold">
                <tr>
                  <th className="px-4 py-3.5 w-10">
                    <button
                      type="button"
                      onClick={toggleSelectAll}
                      className="text-gray-500 hover:text-gray-900"
                    >
                      {isAllSelected ? <CheckSquare size={18} className="text-primary" /> : <Square size={18} />}
                    </button>
                  </th>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Inventory / Stock</th>
                  <th className="px-4 py-3.5">Variants</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map(product => {
                  const isSelected = selectedIds.includes(product.id);
                  const isStockUpdating = stockUpdatingId === product.id;

                  return (
                    <tr
                      key={product.id}
                      className={`hover:bg-gray-50/70 transition-colors ${
                        isSelected ? 'bg-primary/5' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => toggleSelectOne(product.id)}
                          className="text-gray-500 hover:text-gray-900"
                        >
                          {isSelected ? (
                            <CheckSquare size={18} className="text-primary" />
                          ) : (
                            <Square size={18} />
                          )}
                        </button>
                      </td>

                      {/* Product Thumbnail & Title */}
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            onClick={() => {
                              setViewingProduct(product);
                              setIsViewModalOpen(true);
                            }}
                            className="w-12 h-16 rounded bg-gray-100 border border-border overflow-hidden shrink-0 cursor-pointer group relative"
                          >
                            <img
                              src={normalizeImage(product.image_url)}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          </div>
                          <div>
                            <button
                              onClick={() => {
                                setViewingProduct(product);
                                setIsViewModalOpen(true);
                              }}
                              className="font-medium text-gray-900 hover:text-primary transition-colors text-left line-clamp-1"
                            >
                              {product.name}
                            </button>
                            <p className="text-xs text-muted mt-0.5">ID: #{product.id}</p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-4 py-4">
                        <span className="px-2.5 py-1 text-xs font-medium rounded-md bg-gray-100 text-gray-800 border border-gray-200">
                          {product.category || 'General'}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="px-4 py-4 font-semibold text-gray-900 font-serif">
                         ${Number(product.price)}
                      </td>

                      {/* Stock with Quick Adjust Controls */}
                      <td className="px-4 py-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            {/* Stock Badge */}
                            {product.stock === 0 ? (
                              <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                                Out of Stock
                              </span>
                            ) : product.stock <= 5 ? (
                              <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                                Low Stock ({product.stock})
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">
                                {product.stock} In Stock
                              </span>
                            )}
                          </div>

                          {/* Quick Adjuster Buttons */}
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleStockDelta(product.id, -1)}
                              disabled={isStockUpdating || product.stock <= 0}
                              className="p-1 border border-border rounded hover:bg-gray-100 text-gray-600 disabled:opacity-30 transition-colors"
                              title="Decrease stock by 1"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="text-xs font-mono font-medium px-1.5 text-gray-700 min-w-6 text-center">
                              {product.stock}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleStockDelta(product.id, 1)}
                              disabled={isStockUpdating}
                              className="p-1 border border-border rounded hover:bg-gray-100 text-gray-600 disabled:opacity-30 transition-colors"
                              title="Increase stock by 1"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </div>
                      </td>

                      {/* Variants (Sizes/Colors) */}
                      <td className="px-4 py-4 text-xs text-muted">
                        <div>
                          {product.size && (
                            <span className="font-medium text-gray-700">
                              Sizes: {product.size}
                            </span>
                          )}
                        </div>
                        <div>
                          {product.color && (
                            <span className="text-gray-500">
                              Color: {product.color}
                            </span>
                          )}
                        </div>
                        {!product.size && !product.color && (
                          <span className="italic text-gray-400">Default</span>
                        )}
                      </td>

                      {/* Action Buttons */}
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setViewingProduct(product);
                              setIsViewModalOpen(true);
                            }}
                            className="p-2 text-gray-500 hover:text-primary hover:bg-gray-100 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => {
                              setEditingProduct(product);
                              setIsFormModalOpen(true);
                            }}
                            className="p-2 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Edit Product"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => handleOpenSingleDelete(product)}
                            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <ProductModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingProduct(null);
        }}
        product={editingProduct}
        existingCategories={categories}
        onSaved={() => {
          showToast(editingProduct ? 'Product updated successfully!' : 'Product created successfully!');
          loadData();
        }}
      />

      <ProductViewModal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setViewingProduct(null);
        }}
        product={viewingProduct}
        onEdit={(prod) => {
          setEditingProduct(prod);
          setIsFormModalOpen(true);
        }}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setProductToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        count={isBulkDelete ? selectedIds.length : 1}
        title={isBulkDelete ? `Delete ${selectedIds.length} Products?` : `Delete "${productToDelete?.name}"?`}
        loading={deleteLoading}
      />

    </div>
  );
}
