import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, CartItem, Product } from '../lib/supabase';
import { useAuth } from './AuthContext';

type CartContextType = {
  items: CartItem[];
  itemCount: number;
  loading: boolean;
  addToCart: (productId: string, size: 'small' | 'regular', quantity?: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  total: number;
};

const CartContext = createContext<CartContextType>({
  items: [],
  itemCount: 0,
  loading: false,
  addToCart: async () => {},
  removeFromCart: async () => {},
  updateQuantity: async () => {},
  clearCart: async () => {},
  total: 0,
});

const GUEST_CART_KEY = 'scentoria_guest_cart';

type GuestCartItem = {
  productId: string;
  size: 'small' | 'regular';
  quantity: number;
};

function loadGuestCartStorage(): GuestCartItem[] {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveGuestCartStorage(items: GuestCartItem[]) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  async function loadGuestCart() {
    const guestItems = loadGuestCartStorage();
    if (guestItems.length === 0) {
      setItems([]);
      setLoading(false);
      return;
    }
    const productIds = [...new Set(guestItems.map(g => g.productId))];
    const { data: products } = await supabase
      .from('products')
      .select('*, scent_profiles(*)')
      .in('id', productIds);
    const productMap = new Map((products as Product[])?.map(p => [p.id, p]) ?? []);

    const cartItems: CartItem[] = guestItems.map(g => {
      const product = productMap.get(g.productId);
      return {
        id: `guest-${g.productId}-${g.size}`,
        user_id: '',
        product_id: g.productId,
        size: g.size,
        quantity: g.quantity,
        created_at: '',
        products: product,
      };
    });
    setItems(cartItems);
    setLoading(false);
  }

  async function loadCart() {
    if (!user) { setItems([]); return; }
    setLoading(true);
    const { data } = await supabase
      .from('cart_items')
      .select('*, products(*, scent_profiles(*))')
      .eq('user_id', user.id);
    setItems((data as CartItem[]) ?? []);
    setLoading(false);
  }

  async function mergeGuestCartToUser() {
    const guestItems = loadGuestCartStorage();
    if (guestItems.length === 0 || !user) return;
    setLoading(true);

    const { data: dbItems } = await supabase
      .from('cart_items')
      .select('id, product_id, size, quantity')
      .eq('user_id', user.id);
    const existing = dbItems ?? [];

    for (const guestItem of guestItems) {
      const match = existing.find(e => e.product_id === guestItem.productId && e.size === guestItem.size);
      if (match) {
        await supabase
          .from('cart_items')
          .update({ quantity: match.quantity + guestItem.quantity })
          .eq('id', match.id);
      } else {
        await supabase.from('cart_items').insert({
          user_id: user.id,
          product_id: guestItem.productId,
          size: guestItem.size,
          quantity: guestItem.quantity,
        });
      }
    }

    localStorage.removeItem(GUEST_CART_KEY);
    await loadCart();
  }

  useEffect(() => {
    if (user) {
      const guestItems = loadGuestCartStorage();
      if (guestItems.length > 0) {
        mergeGuestCartToUser();
      } else {
        loadCart();
      }
    } else {
      loadGuestCart();
    }
  }, [user]);

  async function addToCart(productId: string, size: 'small' | 'regular', quantity = 1) {
    if (user) {
      const existing = items.find(i => i.product_id === productId && i.size === size);
      if (existing) {
        await supabase.from('cart_items')
          .update({ quantity: existing.quantity + quantity })
          .eq('id', existing.id);
      } else {
        await supabase.from('cart_items').insert({
          user_id: user.id,
          product_id: productId,
          size,
          quantity,
        });
      }
      await loadCart();
    } else {
      const guestItems = loadGuestCartStorage();
      const existing = guestItems.find(i => i.productId === productId && i.size === size);
      if (existing) {
        existing.quantity += quantity;
      } else {
        guestItems.push({ productId, size, quantity });
      }
      saveGuestCartStorage(guestItems);
      await loadGuestCart();
    }
  }

  async function removeFromCart(itemId: string) {
    if (user) {
      await supabase.from('cart_items').delete().eq('id', itemId);
    } else {
      const guestItems = loadGuestCartStorage();
      const updated = guestItems.filter(g => `guest-${g.productId}-${g.size}` !== itemId);
      saveGuestCartStorage(updated);
    }
    setItems(prev => prev.filter(i => i.id !== itemId));
  }

  async function updateQuantity(itemId: string, quantity: number) {
    if (quantity <= 0) { await removeFromCart(itemId); return; }
    if (user) {
      await supabase.from('cart_items').update({ quantity }).eq('id', itemId);
    } else {
      const guestItems = loadGuestCartStorage();
      const item = guestItems.find(g => `guest-${g.productId}-${g.size}` === itemId);
      if (item) {
        item.quantity = quantity;
        saveGuestCartStorage(guestItems);
      }
    }
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, quantity } : i));
  }

  async function clearCart() {
    if (user) {
      await supabase.from('cart_items').delete().eq('user_id', user.id);
    } else {
      localStorage.removeItem(GUEST_CART_KEY);
    }
    setItems([]);
  }

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const total = items.reduce((sum, i) => {
    const p = i.products;
    if (!p) return sum;
    const price = i.size === 'small' ? p.price_small : p.price_regular;
    return sum + price * i.quantity;
  }, 0);

  return (
    <CartContext.Provider value={{ items, itemCount, loading, addToCart, removeFromCart, updateQuantity, clearCart, total }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
