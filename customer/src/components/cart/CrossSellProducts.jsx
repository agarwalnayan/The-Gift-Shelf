import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { HiOutlineSparkles } from 'react-icons/hi2';
import { getProductsApi } from '../../api/productApi.js';
import ProductCard from '../product/ProductCard.jsx';
import { useCart } from '../../context/CartContext.jsx';

/**
 * "You may also like" / "Bought together frequently" strip with bundle discount.
 * Shows featured products outside the current selection and adds a bundle
 * savings badge when 2+ items are in the cart.
 */
const CrossSellProducts = ({ excludeProductIds = [], limit = 4, compact = false }) => {
  const { cart, addItem } = useCart();
  const [products, setProducts] = useState([]);
  const [bundleSavings, setBundleSavings] = useState(0);
  const [isBundleActive, setBundleActive] = useState(false);

  useEffect(() => {
    let isMounted = true;
    getProductsApi({ featured: true, limit: limit + excludeProductIds.length })
      .then(({ data }) => {
        if (!isMounted) return;
        const items = (data.data.products || []).filter((p) => !excludeProductIds.includes(p._id)).slice(0, limit);
        setProducts(items);

        // Calculate bundle savings if 2+ cross-sell items would be in cart
        const crossSellIds = new Set(items.map((p) => p._id));
        const cartItemCount = cart.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0;
        const newItemsInCart = cartItemCount + items.length;

        if (newItemsInCart >= 2 && crossSellIds.size >= 2) {
          // Simple bundle: 10% off when buying 2+ items from this cross-sell set
          const baseTotal = items.reduce((sum, p) => {
            const price = p.discountPrice > 0 ? p.discountPrice : p.price;
            return sum + (price || 0);
          }, 0);
          const discountedTotal = baseTotal * 0.9; // 10% bundle discount
          setBundleSavings(Math.round(baseTotal - discountedTotal));
          setBundleActive(true);
        }
      })
      .catch(() => {
        // Cross-sell is a nice-to-have; fail silently.
      });
    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit]);

  const handleAddToCart = async (product) => {
    const effectivePrice = product.discountPrice > 0 ? product.discountPrice : product.price;
    await addItem(product._id, 1, { product: { ...product, finalPrice: effectivePrice } });
  };

  if (products.length === 0) return null;

  const displayLimit = compact ? 2 : 4;

  return (
    <div className="mt-4 border-t border-[#402820]/[0.1] pt-5">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="h-px w-5 bg-[#c9a35a]" />
        <p className="font-display text-lg font-semibold text-[#2a1d17]">You may also like</p>
      </div>
      {isBundleActive && (
        <div className="mt-2 flex items-center gap-2 text-xs font-medium text-[#14552d]">
          <span className="flex items-center gap-1 rounded-full border border-[#c9a35a]/[0.3] bg-[#faf5ec] px-2.5 py-1 text-[#402820]">
            <HiOutlineSparkles size={12} className="text-[#b78a3c]" /> Bundle: Save ₹{bundleSavings}
          </span>
        </div>
      )}
      <div className={`mt-3 grid gap-3 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
        {products.slice(0, displayLimit).map((product) => {
          const price = product.discountPrice > 0 ? product.discountPrice : product.price;
          const alreadyInCart = cart.items?.some((item) => item.product._id === product._id);
          return (
            <ProductCard
              key={product._id}
              product={product}
              compact={compact}
              showBundleBadge={isBundleActive}
              alreadyInCart={alreadyInCart}
              onAddToCart={handleAddToCart}
            />
          );
        })}
      </div>
      {isBundleActive && products.length >= 2 && (
        <button
          type="button"
          onClick={() => {
            // Add all remaining cross-sell items to cart
            products.slice(displayLimit).forEach((product) => handleAddToCart(product));
            toast.success('Added remaining items to your bag.');
          }}
          className="btn-primary mt-4 w-full py-3 text-sm"
        >
          Add All {products.length - displayLimit}+ More
        </button>
      )}
    </div>
  );
};

export default CrossSellProducts;