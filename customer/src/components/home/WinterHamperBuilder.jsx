import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { HiOutlineCheck, HiOutlineGift, HiOutlinePencilSquare, HiOutlineSparkles } from 'react-icons/hi2';
import { useCart } from '../../context/CartContext.jsx';

const BOX_STYLES = [
  { value: 'pine', label: 'Pine Box', detail: 'Evergreen ribbon', color: '#166534' },
  { value: 'crimson', label: 'Crimson Basket', detail: 'Burgundy bow', color: '#8e1b32' },
  { value: 'champagne', label: 'Champagne Gift Box', detail: 'Gold finish', color: '#b78a3c' },
];

const WinterHamperBuilder = ({ products = [] }) => {
  const { addItem } = useCart();
  const [selectedIds, setSelectedIds] = useState([]);
  const [boxStyle, setBoxStyle] = useState('pine');
  const [note, setNote] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const availableProducts = products.slice(0, 8);
  const selectedProducts = useMemo(
    () => availableProducts.filter((product) => selectedIds.includes(product._id)),
    [availableProducts, selectedIds]
  );
  const bundleTotal = selectedProducts.reduce(
    (sum, product) => sum + (product.finalPrice ?? product.price ?? 0),
    0
  );

  const toggleProduct = (productId) => {
    setSelectedIds((current) => {
      if (current.includes(productId)) return current.filter((id) => id !== productId);
      if (current.length >= 4) {
        toast.error('A winter hamper can contain up to 4 gifts.');
        return current;
      }
      return [...current, productId];
    });
  };

  const addHamperToBag = async () => {
    if (selectedProducts.length < 2) {
      toast.error('Choose at least 2 gifts for your hamper.');
      return;
    }

    setIsAdding(true);
    try {
      localStorage.setItem('tgs_hamper_note', note);
      localStorage.setItem('tgs_hamper_style', boxStyle);
      for (const product of selectedProducts) {
        await addItem(product._id, 1, { product });
      }
      toast.success('Your winter hamper has been added to the gift bag.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'We could not add the hamper. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  if (availableProducts.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-[#12372a] px-4 py-10 text-white sm:px-6 sm:py-14">
      <div aria-hidden="true" className="absolute inset-0 winter-linen opacity-20" />
      <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#f3d59b]/15 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-[#8e1b32]/25 blur-3xl" />

      <div className="container-tgs relative">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#f3d59b]">
              <HiOutlineSparkles size={15} />
              Build your winter hamper
            </span>
            <h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">A gift box made by you, for them.</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-white/65">
            Choose a signature box, add 2–4 thoughtful gifts, and finish it with a note from the heart.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
          <div className="rounded-[2rem] border border-white/15 bg-white/10 p-5 backdrop-blur sm:p-6">
            <p className="text-sm font-semibold">1. Pick your gift box</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {BOX_STYLES.map((style) => (
                <button
                  key={style.value}
                  type="button"
                  aria-pressed={boxStyle === style.value}
                  onClick={() => setBoxStyle(style.value)}
                  className={`relative rounded-2xl border p-4 text-left transition-all ${
                    boxStyle === style.value
                      ? 'border-[#f3d59b] bg-white/15 shadow-lg'
                      : 'border-white/10 bg-black/10 hover:border-white/25'
                  }`}
                >
                  <span
                    className="block h-10 w-10 rounded-xl border border-white/25 shadow-sm"
                    style={{ backgroundColor: style.color }}
                  />
                  <p className="mt-3 text-sm font-semibold">{style.label}</p>
                  <p className="mt-1 text-[11px] text-white/55">{style.detail}</p>
                  {boxStyle === style.value && (
                    <HiOutlineCheck className="absolute right-3 top-3 text-[#f3d59b]" size={18} />
                  )}
                </button>
              ))}
            </div>

            <p className="mt-7 text-sm font-semibold">2. Add 2–4 gifts</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {availableProducts.map((product) => {
                const selected = selectedIds.includes(product._id);
                return (
                  <button
                    key={product._id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleProduct(product._id)}
                    className={`group relative overflow-hidden rounded-2xl border text-left transition-all ${
                      selected
                        ? 'border-[#f3d59b] bg-white/15 shadow-lg'
                        : 'border-white/10 bg-black/10 hover:-translate-y-1 hover:border-white/25'
                    }`}
                  >
                    <img
                      src={product.images?.[0]?.url}
                      alt=""
                      className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="p-3">
                      <p className="line-clamp-2 text-xs font-semibold">{product.name}</p>
                      <p className="mt-1 text-xs text-[#f3d59b]">₹{product.finalPrice ?? product.price}</p>
                    </div>
                    {selected && (
                      <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#f3d59b] text-[#12372a] shadow-md">
                        <HiOutlineCheck size={16} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/15 bg-[#fffaf4] p-6 text-[#402820] shadow-[0_25px_70px_-35px_rgba(0,0,0,.8)]">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#8e1b32] text-white">
                <HiOutlineGift size={22} />
              </div>
              <div>
                <p className="text-sm font-semibold">Your hamper preview</p>
                <p className="text-xs text-[#402820]/55">{selectedProducts.length} of 4 gifts selected</p>
              </div>
            </div>

            <div className="mt-5 min-h-24 rounded-2xl border border-dashed border-[#402820]/15 bg-white p-4">
              {selectedProducts.length === 0 ? (
                <p className="py-5 text-center text-xs text-[#402820]/45">Your chosen gifts will appear here.</p>
              ) : (
                <div className="space-y-2">
                  {selectedProducts.map((product) => (
                    <div key={product._id} className="flex items-center justify-between gap-3 text-xs">
                      <span className="truncate font-medium">{product.name}</span>
                      <span className="font-semibold">₹{product.finalPrice ?? product.price}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <label className="mt-5 block">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <HiOutlinePencilSquare size={16} className="text-[#8e1b32]" />
                Add a note card
              </span>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={240}
                rows={3}
                placeholder="A few warm words for the recipient…"
                className="mt-2 w-full resize-none rounded-xl border border-[#402820]/15 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#8e1b32]/50 focus:ring-4 focus:ring-[#8e1b32]/10"
              />
            </label>

            <div className="mt-5 flex items-end justify-between border-t border-[#402820]/10 pt-4">
              <div>
                <p className="text-xs text-[#402820]/50">Bundle subtotal</p>
                <p className="mt-1 text-2xl font-semibold">₹{bundleTotal}</p>
              </div>
              <p className="text-right text-[10px] leading-4 text-[#402820]/45">Box and note<br />saved with your bundle</p>
            </div>

            <button
              type="button"
              disabled={selectedProducts.length < 2 || isAdding}
              onClick={addHamperToBag}
              className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#8e1b32] to-[#166534] px-5 py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isAdding ? 'Adding your hamper…' : 'Add hamper to gift bag'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WinterHamperBuilder;
