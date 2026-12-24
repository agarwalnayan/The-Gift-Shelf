import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import {
  getCartApi,
  addToCartApi,
  updateCartItemApi,
  removeFromCartApi,
  clearCartApi,
  applyCouponApi,
  removeCouponApi,
} from '../api/cartApi.js';
import { evaluatePromotionsApi } from '../api/promotionApi.js';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'tgs_guest_cart';

// A deleted/unpublished product can leave an orphaned line item in a saved
// server cart (populate returns `product: null`). Never let that crash the UI:
// drop unusable lines whenever a cart payload enters state.
const isValidCartItem = (item) => Boolean(item && item.product && item.product._id);

const sanitizeCart = (rawCart) => {
  if (!rawCart || typeof rawCart !== 'object') return { items: [] };
  const rawItems = Array.isArray(rawCart.items) ? rawCart.items : [];
  return { ...rawCart, items: rawItems.filter(isValidCartItem) };
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [isLoading, setIsLoading] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [promotionDiscount, setPromotionDiscount] = useState(0);
  const [appliedPromotion, setAppliedPromotion] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const hasMergedGuestCart = useRef(false);
  const guestCartRef = useRef({ items: [] });
  const cartRequestSeq = useRef(0);
  const promotionRequestSeq = useRef(0);

  const loadGuestCart = () => {
    let next = { items: [] };
    try {
      const saved = localStorage.getItem(GUEST_CART_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && Array.isArray(parsed.items)) {
          next = sanitizeCart(parsed);
        }
      }
    } catch {
      next = { items: [] };
    }
    guestCartRef.current = next;
    setCart(next);
  };

  const saveGuestCart = (updatedCart) => {
    try {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(updatedCart));
    } catch (e) {
      console.warn('Failed to save guest cart to localStorage.', e);
    }
  };

  // Keep guest cart updates synchronous against the latest ref value so
  // several awaited addItem() calls in a loop never overwrite each other.
  const commitGuestCart = (updater) => {
    const raw =
      typeof updater === 'function' ? updater(guestCartRef.current) : updater;
    const next = sanitizeCart(raw);
    guestCartRef.current = next;
    saveGuestCart(next);
    setCart(next);
  };

  const clearGuestCart = () => {
    try {
      localStorage.removeItem(GUEST_CART_KEY);
    } catch (e) {
      console.warn('Failed to clear guest cart from localStorage.', e);
    }
    guestCartRef.current = { items: [] };
  };

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);

  const refreshCart = useCallback(async () => {
    if (!user) {
      // Do not clobber an in-flight guest cart mutation.
      return;
    }
    const seq = ++cartRequestSeq.current;
    setIsLoading(true);
    try {
      const { data } = await getCartApi();
      if (seq !== cartRequestSeq.current) return;
      const serverCart = data.data.cart;
      const orphanedItems = (serverCart?.items || []).filter((item) => !isValidCartItem(item));
      if (orphanedItems.length > 0) {
        // Housekeeping: remove references to products that no longer exist
        // so the server cart eventually cleans itself up.
        orphanedItems.forEach((item) => {
          if (item?._id) removeFromCartApi(item._id).catch(() => {});
        });
      }
      setCart(sanitizeCart(serverCart));

      // Re-validate a previously applied coupon so the discount amount is
      // always fresh (e.g. after a page reload) — silently drop it if it's
      // no longer valid rather than surfacing an error on plain load.
      if (data.data.cart.couponCode) {
        try {
          const applied = await applyCouponApi(data.data.cart.couponCode);
          if (seq !== cartRequestSeq.current) return;
          setDiscount(applied.data.data.discount);
        } catch (error) {
          if (seq !== cartRequestSeq.current) return;
          setDiscount(0);
          // Clear the stale coupon server-side so the UI doesn't keep showing
          // an "Applied" badge with no discount.
          setCart((prev) =>
            prev.couponCode ? { ...prev, couponCode: null } : prev
          );
          removeCouponApi().catch(() => {});
        }
      } else {
        setDiscount(0);
      }
    } catch (error) {
      console.error('Failed to refresh cart', error);
    } finally {
      if (seq === cartRequestSeq.current) setIsLoading(false);
    }
  }, [user]);

  // Initial load + guest cart merge, coordinated so the merge always finishes
  // before the server cart is fetched and rendered.
  useEffect(() => {
    let cancelled = false;

    if (!user) {
      hasMergedGuestCart.current = false;
      cartRequestSeq.current += 1; // invalidate any pending server fetch
      setDiscount(0);
      setPromotionDiscount(0);
      setAppliedPromotion(null);
      setIsLoading(false);
      loadGuestCart();
      return;
    }

    const initialize = async () => {
      cartRequestSeq.current += 1; // invalidate any older cart fetch
      setIsLoading(true);
      try {
        if (!hasMergedGuestCart.current) {
          hasMergedGuestCart.current = true;
          let guestCart = null;
          try {
            const saved = localStorage.getItem(GUEST_CART_KEY);
            if (saved) guestCart = JSON.parse(saved);
          } catch {
            clearGuestCart();
          }

          if (
            guestCart &&
            Array.isArray(guestCart.items) &&
            guestCart.items.length > 0
          ) {
            const failedItems = [];
            for (const item of guestCart.items) {
              if (!isValidCartItem(item)) {
                failedItems.push(item);
                continue;
              }
              try {
                await addToCartApi({
                  productId: item.product._id,
                  quantity: item.quantity,
                  variantSku: item.variantSku,
                  customizations: item.customizations || [],
                });
              } catch (itemErr) {
                console.error('Failed to merge guest cart item', item, itemErr);
                failedItems.push(item);
              }
            }

            if (failedItems.length > 0) {
              const residualCart = { ...guestCart, items: failedItems };
              try {
                localStorage.setItem(GUEST_CART_KEY, JSON.stringify(residualCart));
              } catch (e) {
                console.warn('Failed to persist unmerged guest cart items', e);
              }
              toast.error(
                `Some items couldn't be restored (${failedItems.length} item${failedItems.length > 1 ? 's' : ''}). They may no longer be available.`
              );
            } else {
              clearGuestCart();
            }
          } else if (guestCart) {
            clearGuestCart();
          }
        }

        if (!cancelled) await refreshCart();
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    initialize();

    return () => {
      cancelled = true;
    };
  }, [user, refreshCart]);

  // Normalise a customizations array to the same wire format the backend
  // uses in isSameLine(), so guest-side deduplication is always consistent.
  const normaliseCustomizations = (customizations) =>
    [...customizations]
      .sort((x, y) => x.key.localeCompare(y.key))
      .map((c) => ({
        key: c.key,
        label: c.label,
        type: c.type,
        value: c.value,
        additionalPrice: c.additionalPrice,
      }));

  const addItem = async (productId, quantity = 1, options = {}) => {
    const {
      variantSku = null,
      customizations = [],
      product = null,
    } = options;

    if (!user) {
      if (!product) {
        toast.error('Unable to add product.');
        return;
      }

      const normalisedIncoming = normaliseCustomizations(customizations);
      const incomingKey = JSON.stringify(normalisedIncoming);
      const customizationPrice = customizations.reduce(
        (sum, c) => sum + (c.additionalPrice || 0),
        0
      );
      const matchedVariant = variantSku
        ? (product.variants || []).find((v) => v.sku === variantSku)
        : null;
      const unitPrice =
        matchedVariant?.price ?? product.finalPrice ?? product.price ?? 0;

      commitGuestCart((prevCart) => {
        const prevItems = prevCart.items || [];
        const existingItemIndex = prevItems.findIndex((item) => {
          if (item.product._id !== product._id) return false;
          if ((item.variantSku || null) !== (variantSku || null)) return false;
          // Use the same field-pick + sort as backend isSameLine so that
          // guest-side deduplication matches what the server will do on merge.
          const existingKey = JSON.stringify(normaliseCustomizations(item.customizations || []));
          return existingKey === incomingKey;
        });

        if (existingItemIndex > -1) {
          const updatedItems = prevItems.map((item, idx) =>
            idx === existingItemIndex
              ? { ...item, quantity: item.quantity + quantity, priceAtAddition: unitPrice }
              : item
          );
          return { ...prevCart, items: updatedItems };
        }

        return {
          ...prevCart,
          items: [
            ...prevItems,
            {
              _id: `guest-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              product,
              quantity,
              variantSku,
              customizations,
              priceAtAddition: unitPrice,
              customizationPrice,
            },
          ],
        };
      });

      toast.success('Added to cart');
      openDrawer();
      return;
    }


    const { data } = await addToCartApi({
      productId,
      quantity,
      variantSku,
      customizations,
    });

    setCart(sanitizeCart(data.data.cart));

    toast.success('Added to cart');

    openDrawer();
  };

  const updateItem = async (itemId, quantity) => {
    if (!user) {
      commitGuestCart((prevCart) => ({
        ...prevCart,
        items: (prevCart.items || []).map((item) =>
          item._id === itemId ? { ...item, quantity } : item
        ),
      }));
      return;
    }

    const { data } = await updateCartItemApi({ itemId, quantity });

    setCart(sanitizeCart(data.data.cart));
  };

  const removeItem = async (itemId) => {
    if (!user) {
      commitGuestCart((prevCart) => ({
        ...prevCart,
        items: (prevCart.items || []).filter((item) => item._id !== itemId),
      }));

      toast.success('Removed from cart');
      return;
    }

    const previousCart = cart;
    const optimisticCart = {
      ...cart,
      items: cart.items.filter((item) => item._id !== itemId),
    };
    
    setCart(optimisticCart);

    try {
      const { data } = await removeFromCartApi(itemId);
      setCart(sanitizeCart(data.data.cart));
      toast.success('Removed from cart');
    } catch (error) {
      setCart(previousCart);
      toast.error(error.response?.data?.message || 'Failed to remove item');
    }
  };

  const clearCart = async () => {
    if (!user) {
      commitGuestCart({ items: [] });
      setDiscount(0);
      setPromotionDiscount(0);
      setAppliedPromotion(null);
      return;
    }

    const { data } = await clearCartApi();

    setCart(sanitizeCart(data.data.cart));

    setDiscount(0);
  };

  const applyCoupon = async (code) => {
    const { data } = await applyCouponApi(code);
    setCart(sanitizeCart(data.data.cart));
    setDiscount(data.data.discount);
    toast.success(`Coupon ${data.data.couponCode} applied`);
    return data.data.discount;
  };

  const removeCoupon = async () => {
    const { data } = await removeCouponApi();
    setCart(sanitizeCart(data.data.cart));
    setDiscount(0);
    toast.success('Coupon removed');
  };

  const evaluatePromotions = useCallback(async () => {
    const seq = ++promotionRequestSeq.current;
    if (!cart.items || cart.items.length === 0) {
      setPromotionDiscount(0);
      setAppliedPromotion(null);
      return;
    }

    const subtotal = cart.items.reduce((sum, item) => {
      const unitPrice =
        (item.priceAtAddition || item.product?.finalPrice || item.product?.price || 0) +
        (item.customizationPrice || 0);
      return sum + unitPrice * item.quantity;
    }, 0);

    try {
      const cartData = {
        cartItems: cart.items.map((item) => {
          const category = item.product?.category;
          const categoryId =
            typeof category === 'object'
              ? category?._id || category?.id || null
              : category || null;
          return {
            productId: item.product._id,
            quantity: item.quantity,
            price:
              (item.priceAtAddition || item.product?.finalPrice || item.product?.price || 0) +
              (item.customizationPrice || 0),
            categoryId,
            variantSku: item.variantSku || null,
          };
        }),
        subtotal,
        userId: user?._id || null,
        isNewCustomer: false, // This would need to be determined from user's order history
      };

      const { data } = await evaluatePromotionsApi(cartData);
      if (seq !== promotionRequestSeq.current) return;
      const applicablePromotions = data.data.applicablePromotions || [];

      if (applicablePromotions.length > 0) {
        // Pick the highest discount; free shipping wins ties.
        const bestPromotion = [...applicablePromotions].sort((a, b) => {
          const discountDiff = (b.discountAmount || 0) - (a.discountAmount || 0);
          if (discountDiff !== 0) return discountDiff;
          return Number(Boolean(b.freeShipping)) - Number(Boolean(a.freeShipping));
        })[0];
        setPromotionDiscount(bestPromotion.discountAmount || 0);
        setAppliedPromotion(bestPromotion);
      } else {
        setPromotionDiscount(0);
        setAppliedPromotion(null);
      }
    } catch (error) {
      if (seq !== promotionRequestSeq.current) return;
      console.error('Failed to evaluate promotions:', error);
      setPromotionDiscount(0);
      setAppliedPromotion(null);
    }
  }, [cart, user]);

  const itemCount = cart.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  // Evaluate promotions whenever cart changes
  useEffect(() => {
    evaluatePromotions();
  }, [evaluatePromotions]);

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        itemCount,
        discount,
        promotionDiscount,
        appliedPromotion,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        addItem,
        updateItem,
        removeItem,
        clearCart,
        refreshCart,
        applyCoupon,
        removeCoupon,
        evaluatePromotions,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};