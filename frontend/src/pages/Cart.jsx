import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function Cart() {
  const { cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();
  const { user } = useAuth();

  const shipping = cartTotal > 150 ? 0 : 12.00;
  const total = cartTotal + shipping;

  if (cartItems.length === 0) {
    return (
      <div className="pt-32 pb-20 text-center">
        <ShoppingBag size={64} className="mx-auto text-border mb-6" />
        <h1 className="font-serif text-4xl mb-4">Your Bag is Empty</h1>
        <p className="text-muted mb-8">Looks like you haven't added anything to your bag yet.</p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-3 bg-primary text-white px-8 py-4 text-sm font-semibold tracking-wider uppercase hover:bg-accent transition-colors"
        >
          Continue Shopping
          <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-24 lg:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl lg:text-5xl mb-10">Shopping Bag</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          <div className="lg:col-span-2 space-y-6">
            {cartItems.map((item, index) => (
              <div key={`${item.id}-${item.color}-${item.size}-${index}`} className="flex gap-4 sm:gap-6 pb-6 border-b border-border">
                <Link to={`/product/${item.id}`} className="w-24 h-32 sm:w-32 sm:h-40 bg-gray-100 flex-shrink-0">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-4">
                    <div>
                      <Link to={`/product/${item.id}`} className="font-medium hover:text-accent transition-colors">
                        {item.name}
                      </Link>
                      <p className="text-sm text-muted mt-1">{item.category}</p>
                      <p className="text-sm text-muted">Color: {item.color}</p>
                      <p className="text-sm text-muted">Size: {item.size}</p>
                    </div>
                    <div className="text-right">
                       <p className="font-semibold">${(item.price * item.quantity)}</p>
                      <button
                        onClick={() => removeFromCart(item.id, item.color, item.size)}
                        className="text-muted hover:text-accent mt-4 inline-flex items-center gap-1 text-sm"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-4">
                    <div className="flex items-center border border-border">
                      <button
                        onClick={() => updateQuantity(item.id, item.color, item.size, Math.max(1, item.quantity - 1))}
                        className="p-2 hover:bg-gray-50"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-4 py-2 text-sm min-w-[40px] text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.color, item.size, item.quantity + 1)}
                        className="p-2 hover:bg-gray-50"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-secondary p-6 lg:p-8 space-y-4">
              <h3 className="font-semibold text-lg mb-4">Order Summary</h3>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Subtotal</span>
                <span>${cartTotal}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted">Shipping</span>
                <span>{shipping === 0 ? 'Free' : `$${shipping}`}</span>
              </div>
              <div className="border-t border-border pt-4 flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>${total}</span>
              </div>
              {shipping === 0 && (
                <p className="text-xs text-accent text-center">You qualify for free shipping!</p>
              )}
              <Link
                to="/checkout"
                className="w-full bg-primary text-white py-4 text-sm font-semibold tracking-wider uppercase text-center block hover:bg-accent transition-colors"
              >
                Proceed to Checkout
              </Link>
              <Link
                to="/shop"
                className="w-full border border-primary text-primary py-4 text-sm font-semibold tracking-wider uppercase text-center block hover:bg-primary hover:text-white transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
