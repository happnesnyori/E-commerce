import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const syncFromApi = async () => {
    try {
      const data = await api.cart.get();
      setCartItems(data.items || []);
    } catch (_) {
      // Guest or not logged in, keep local state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = localStorage.getItem('elan_user');
    if (user) {
      syncFromApi();
    } else {
      const saved = localStorage.getItem('elan_cart');
      setCartItems(saved ? JSON.parse(saved) : []);
      setLoading(false);
    }
  }, []);

  const saveLocal = (items) => {
    localStorage.setItem('elan_cart', JSON.stringify(items));
  };

  const addToCart = async (product, selectedColor, selectedSize, quantity = 1) => {
    const user = localStorage.getItem('elan_user');
    if (user) {
      try {
        await api.cart.add(product.id, quantity);
        await syncFromApi();
        return;
      } catch (err) {
        console.error('Failed to add to cart via API', err);
      }
    }
    setCartItems(prev => {
      const existing = prev.find(
        item => item.id === product.id && item.color === selectedColor && item.size === selectedSize
      );
      if (existing) {
        const next = prev.map(item =>
          item.id === product.id && item.color === selectedColor && item.size === selectedSize
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
        saveLocal(next);
        return next;
      }
      const next = [...prev, { ...product, color: selectedColor, size: selectedSize, quantity }];
      saveLocal(next);
      return next;
    });
  };

  const removeFromCart = async (productId, color, size) => {
    const user = localStorage.getItem('elan_user');
    if (user) {
      try {
        const all = await api.cart.get();
        const item = (all.items || []).find(
          i => i.product_id === productId
        );
        if (item) {
          await api.cart.remove(item.id);
          await syncFromApi();
          return;
        }
      } catch (err) {
        console.error('Failed to remove from cart via API', err);
      }
    }
    setCartItems(prev => {
      const next = prev.filter(
        item => !(item.id === productId && item.color === color && item.size === size)
      );
      saveLocal(next);
      return next;
    });
  };

  const updateQuantity = async (productId, color, size, quantity) => {
    if (quantity < 1) return;
    const user = localStorage.getItem('elan_user');
    if (user) {
      try {
        const all = await api.cart.get();
        const item = (all.items || []).find(
          i => i.product_id === productId
        );
        if (item) {
          await api.cart.update(item.id, quantity);
          await syncFromApi();
          return;
        }
      } catch (err) {
        console.error('Failed to update cart via API', err);
      }
    }
    setCartItems(prev => {
      const next = prev.map(item =>
        item.id === productId && item.color === color && item.size === size
          ? { ...item, quantity }
          : item
      );
      saveLocal(next);
      return next;
    });
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, cartCount, cartTotal, loading, refreshCart: syncFromApi }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
