import { useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';
import { StoreContext } from './useStore';

function getOrCreateSessionId() {
  let sid = localStorage.getItem('atelier_session_id');
  if (!sid) {
    sid = `sess_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
    localStorage.setItem('atelier_session_id', sid);
  }
  return sid;
}

const EMPTY_CART = {
  items: [],
  promoCode: '',
  discountPercent: 0,
  subtotal: 0,
  discountAmount: 0,
  discountedSubtotal: 0,
  freeShippingThreshold: 250,
  freeShippingRemaining: 250,
  qualifiesFreeShipping: false,
  totalItems: 0,
};

export function StoreProvider({ children }) {
  const [sessionId] = useState(getOrCreateSessionId);
  const [cart, setCart] = useState(EMPTY_CART);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoadingCart, setIsLoadingCart] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('atelier_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message) => {
    setToast({ id: Date.now(), message });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2600 ? null : prev));
    }, 2800);
  }, []);

  useEffect(() => {
    let active = true;
    api
      .getCart(sessionId)
      .then((data) => {
        if (active && data) setCart(data);
      })
      .catch(() => {
        // Keep local empty state if backend is starting up
      });
    return () => {
      active = false;
    };
  }, [sessionId]);

  useEffect(() => {
    localStorage.setItem('atelier_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const addToCart = useCallback(
    async (product, swatch, quantity = 1, openDrawer = true) => {
      setIsLoadingCart(true);
      const selectedSwatch = swatch || product.swatches?.[0] || {
        name: product.color,
        hex: product.colorHex,
        image: product.images?.[0],
      };

      const itemPayload = {
        productId: product._id || product.id,
        slug: product.slug,
        title: product.title,
        category: product.category,
        price: product.price,
        swatchName: selectedSwatch.name,
        swatchHex: selectedSwatch.hex,
        image: selectedSwatch.image || product.images?.[0],
        quantity,
      };

      try {
        const updated = await api.addToCart(sessionId, itemPayload);
        setCart(updated);
        showToast(`Added ${quantity}m of ${product.title} (${selectedSwatch.name})`);
        if (openDrawer) setIsCartOpen(true);
      } catch {
        setCart((prev) => {
          const items = [...prev.items];
          const idx = items.findIndex(
            (i) => i.productId === itemPayload.productId && i.swatchName === itemPayload.swatchName
          );
          if (idx > -1) {
            items[idx] = { ...items[idx], quantity: items[idx].quantity + quantity };
          } else {
            items.push(itemPayload);
          }
          const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
          const discountAmount = Math.round((subtotal * prev.discountPercent) / 100);
          const discountedSubtotal = Math.max(0, subtotal - discountAmount);
          return {
            ...prev,
            items,
            subtotal,
            discountAmount,
            discountedSubtotal,
            freeShippingRemaining: Math.max(0, 250 - discountedSubtotal),
            qualifiesFreeShipping: discountedSubtotal >= 250,
            totalItems: items.reduce((s, i) => s + i.quantity, 0),
          };
        });
        showToast(`Added ${quantity}m of ${product.title}`);
        if (openDrawer) setIsCartOpen(true);
      } finally {
        setIsLoadingCart(false);
      }
    },
    [sessionId, showToast]
  );

  const updateQuantity = useCallback(
    async (productId, swatchName, quantity) => {
      try {
        const updated = await api.updateCartItem(sessionId, { productId, swatchName, quantity });
        setCart(updated);
      } catch (err) {
        console.error(err);
      }
    },
    [sessionId]
  );

  const removeItem = useCallback(
    async (productId, swatchName) => {
      try {
        const updated = await api.removeCartItem(sessionId, { productId, swatchName });
        setCart(updated);
      } catch (err) {
        console.error(err);
      }
    },
    [sessionId]
  );

  const applyPromoCode = useCallback(
    async (code) => {
      setPromoError('');
      try {
        const updated = await api.applyPromo(sessionId, code);
        setCart(updated);
        if (code) showToast(`Atelier code ${code.toUpperCase()} applied`);
      } catch (err) {
        setPromoError(err.message);
      }
    },
    [sessionId, showToast]
  );

  const completeOrder = useCallback(
    async (orderDetails) => {
      const order = await api.createOrder({
        sessionId,
        items: cart.items,
        promoCode: cart.promoCode,
        discountPercent: cart.discountPercent,
        ...orderDetails,
      });
      setCart(EMPTY_CART);
      return order;
    },
    [sessionId, cart.items, cart.promoCode, cart.discountPercent]
  );

  const toggleWishlist = useCallback(
    (productId, title) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        showToast(
          exists
            ? `Removed ${title || 'fabric'} from saved swatches`
            : `Saved ${title || 'fabric'} to wishlist`
        );
        return next;
      });
    },
    [showToast]
  );

  const value = {
    sessionId,
    cart,
    isCartOpen,
    isLoadingCart,
    promoError,
    wishlist,
    toast,
    openCart: () => setIsCartOpen(true),
    closeCart: () => setIsCartOpen(false),
    addToCart,
    updateQuantity,
    removeItem,
    applyPromoCode,
    completeOrder,
    toggleWishlist,
    isWishlisted: (id) => wishlist.includes(id),
    clearPromoError: () => setPromoError(''),
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
