import { useMemo, useState } from 'react';
import { HiOutlineSparkles } from 'react-icons/hi2';

/**
 * Truthful Live Personalization Preview tied directly to the product's
 * actual image and configured customization fields.
 */
const PersonalizationPreview = ({ customizationOptions = [], customizationValues = {}, productImage, productName }) => {
  const [viewMode, setViewMode] = useState('product');

  const activeOptions = useMemo(() => {
    return customizationOptions
      .filter((option) => option.isEnabled)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [customizationOptions]);

  const hasActiveValues = activeOptions.some((option) => {
    const value = customizationValues[option.key];
    return value !== undefined && value !== null && value !== '';
  });

  if (!hasActiveValues) {
    return (
      <div className="surface-card p-6 text-center">
        <HiOutlineSparkles className="mx-auto text-[#b78a3c]" size={20} />
        <p className="mt-2.5 text-[12.5px] font-medium text-[#402820]/[0.75]">Live personalisation summary</p>
        <p className="mt-1 text-[11.5px] text-[#402820]/[0.5]">
          Enter your details above to see them gathered here before adding to your bag.
        </p>
      </div>
    );
  }

  const textValues = activeOptions
    .filter((option) => ['text_input', 'multi_text_input', 'gift_message', 'special_instructions'].includes(option.type))
    .flatMap((option) => {
      const value = customizationValues[option.key];
      return Array.isArray(value) ? value : [value];
    })
    .filter((value) => typeof value === 'string' && value.trim())
    .slice(0, 3);

  const imageValue = activeOptions
    .filter((option) => ['image_upload', 'multi_image_upload'].includes(option.type))
    .flatMap((option) => {
      const value = customizationValues[option.key];
      return Array.isArray(value) ? value : [value];
    })
    .find(Boolean);

  const colorValue = activeOptions
    .filter((option) => option.type === 'text_color')
    .map((option) => customizationValues[option.key])
    .find((val) => typeof val === 'string' && val.trim());

  const renderValue = (option, value) => {
    if (option.type === 'image_upload' || option.type === 'multi_image_upload') {
      const urls = Array.isArray(value) ? value : [value];
      return (
        <div className="mt-2 flex flex-wrap gap-2">
          {urls.filter(Boolean).map((url, index) => (
            <img key={url} src={url} alt={`${option.label} preview ${index + 1}`} className="h-14 w-14 border border-[#402820]/[0.1] object-cover" />
          ))}
        </div>
      );
    }

    if (option.type === 'text_color') {
      return (
        <div className="mt-1.5 flex items-center gap-2">
          <span className="h-4 w-4 border border-[#402820]/[0.2]" style={{ backgroundColor: value }} />
          <span className="text-xs text-[#402820]/[0.7]">{value}</span>
        </div>
      );
    }

    if (option.type === 'date_input') {
      const parsed = new Date(value);
      return (
        <p className="mt-1 text-sm text-[#402820]/[0.8]">
          {Number.isNaN(parsed.getTime())
            ? value
            : parsed.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
        </p>
      );
    }

    if (Array.isArray(value)) {
      const display = value.filter(Boolean).join(', ');
      return display ? <p className="mt-1 text-sm text-[#402820]/[0.8]">{display}</p> : null;
    }

    return typeof value === 'string' && value.trim()
      ? <p className="mt-1 text-sm text-[#402820]/[0.8]">{value}</p>
      : null;
  };

  return (
    <div className="surface-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#402820]/[0.1] px-5 py-3.5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#742029]">
            Live personalisation preview
          </p>
          <p className="mt-1 text-[11.5px] text-[#402820]/[0.55]">
            Review your words, photo and choices before adding to your bag
          </p>
        </div>

        <div className="flex border border-[#402820]/[0.15] text-[10px] font-semibold uppercase tracking-[0.12em]">
          <button
            type="button"
            onClick={() => setViewMode('product')}
            className={`px-3 py-1.5 transition-colors ${
              viewMode === 'product' ? 'bg-[#402820] text-[#fffaf4]' : 'text-[#402820]/[0.6]'
            }`}
          >
            Product
          </button>
          <button
            type="button"
            onClick={() => setViewMode('text')}
            className={`px-3 py-1.5 transition-colors ${
              viewMode === 'text' ? 'bg-[#402820] text-[#fffaf4]' : 'text-[#402820]/[0.6]'
            }`}
          >
            Text card
          </button>
        </div>
      </div>

      {viewMode === 'text' ? (
        <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-[#12372a] p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-[#f3d59b]/[0.15]"
          />
          <div className="relative w-full max-w-sm border border-[#e8bd67]/[0.45] bg-[#fffaf4] p-5 text-center">
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.24em] text-[#742029]">The Gift Shelf</p>
            <p
              className="mt-3 break-words font-display text-xl italic leading-snug"
              style={{ color: colorValue || '#402820' }}
            >
              {textValues[0] || 'Your custom personalisation'}
            </p>
            {textValues.slice(1).map((line, i) => (
              <p key={i} className="mt-1.5 text-xs text-[#402820]/[0.7]">{line}</p>
            ))}
          </div>
        </div>
      ) : (
        <div className="relative aspect-[16/10] overflow-hidden bg-[#f1e7da]">
          {productImage?.url && (
            <img src={productImage.url} alt={productName} className="h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1f130e]/[0.55] via-transparent to-transparent" />
          <div className="absolute inset-x-4 bottom-4 border border-[#f3d59b]/[0.35] bg-[#fffaf4]/[0.95] p-3.5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#742029]">Custom details</p>
            {textValues.length > 0 ? (
              <p
                className="mt-1 break-words font-display text-lg font-medium"
                style={{ color: colorValue || '#402820' }}
              >
                {textValues[0]}
              </p>
            ) : (
              <p className="mt-1 font-display text-base font-medium text-[#402820]">Personalisation added</p>
            )}
            {imageValue && (
              <img
                src={imageValue}
                alt="Uploaded customization preview"
                className="mt-2 h-14 w-14 border-2 border-white object-cover shadow"
              />
            )}
          </div>
        </div>
      )}

      <div className="space-y-3 p-5">
        {activeOptions.map((option) => {
          const value = customizationValues[option.key];
          if (!value && value !== false && value !== 0) return null;
          return (
            <div key={option.key} className="border-b border-[#402820]/[0.08] pb-2.5 last:border-0 last:pb-0">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#402820]/[0.45]">{option.label}</p>
              {renderValue(option, value)}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PersonalizationPreview;
