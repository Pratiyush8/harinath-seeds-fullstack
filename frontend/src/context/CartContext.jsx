import { createContext, useContext, useEffect, useState } from "react";
import { useToast } from "./ToastContext.jsx";

const CartContext = createContext(null);
const STORAGE_KEY = "hs-cart";

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  });
  const [isOpen, setIsOpen] = useState(false);
  const toast = useToast();

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  function addToCart(product, qty = 1) {
    if (!product || product.stock <= 0) {
      toast && toast("This item is out of stock", "err");
      return;
    }
    setCart(prev => {
      const existing = prev.find(c => c.productId === product.id);
      const newQty = (existing ? existing.qty : 0) + qty;
      if (newQty > product.stock) {
        toast && toast(`Only ${product.stock} left in stock`, "err");
        return prev;
      }
      if (existing) {
        return prev.map(c => c.productId === product.id ? { ...c, qty: newQty } : c);
      }
      return [...prev, { productId: product.id, qty }];
    });
    toast && toast(`${product.name} added to cart`);
  }

  function changeQty(productId, delta, stock) {
    setCart(prev => {
      const next = prev.map(c => {
        if (c.productId !== productId) return c;
        let qty = c.qty + delta;
        if (stock != null && qty > stock) { qty = stock; toast && toast(`Only ${stock} left in stock`, "err"); }
        return { ...c, qty };
      }).filter(c => c.qty > 0);
      return next;
    });
  }

  function removeFromCart(productId) {
    setCart(prev => prev.filter(c => c.productId !== productId));
  }

  function clearCart() {
    setCart([]);
  }

  const count = cart.reduce((s, c) => s + c.qty, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, changeQty, removeFromCart, clearCart, count, isOpen, setIsOpen }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
