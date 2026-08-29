import { AlertTriangle, Trash2, X } from 'lucide-react';

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, title, message, count = 1, loading = false }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white w-full max-w-md rounded-none sm:rounded-xl shadow-2xl border border-border overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
              <AlertTriangle size={24} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 font-serif">
                {title || (count > 1 ? `Delete ${count} Products?` : 'Delete Product?')}
              </h3>
              <p className="text-sm text-muted mt-2 leading-relaxed">
                {message || (
                  count > 1
                    ? `Are you sure you want to delete these ${count} selected products? This action cannot be undone.`
                    : 'Are you sure you want to delete this product? All related images and records will be permanently removed.'
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50/70 border-t border-border flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border border-border rounded-md hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="px-5 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md shadow-xs transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 size={16} />
                <span>Delete Permanently</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
