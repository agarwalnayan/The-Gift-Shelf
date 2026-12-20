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
      <div className="rounded-2xl border border-dashed border-[#402820]/20 bg-[#faf6f0] p-6 text-center">
        <HiOutlineSparkles className="mx-auto text-[#b78a3c]" size={22} />
        <p className="mt-2.5 text-sm font-medium text-[#402820]/75">Live personalization summary</p>
        <p className="mt-1 text-xs text-[#402820]/50">Enter your customization details above to preview them here.</p>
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
            <img key={url} src={url} alt={`${option.label} preview ${index + 1}`} className="h-14 w-14 rounded-lg object-cover" />
          ))}
        </div>
      );
    }

    if (option.type === 'text_color') {
      return (
        <div className="mt-1.5 flex items-center gap-2">
          <span className="h-4 w-4 rounded-full border border-[#402820]/20" style={{ backgroundColor: value }} />
          <span className="text-xs text-[#402820]/70">{value}</span>
        </div>
      );
    }

    if (option.type === 'date_input') {
      const parsed = new Date(value);
      return (
        <p className="mt-1 text-sm text-[#402820]/80">
          {Number.isNaN(parsed.getTime())
            ? value
            : parsed.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
        </p>
      );
    }

    if (Array.isArray(value)) {
      const display = value.filter(Boolean).join(', ');
      return display ? <p className="mt-1 text-sm text-[#402820]/80">{display}</p> : null;
    }

    return typeof value === 'string' && value.trim()
      ? <p className="mt-1 text-sm text-[#402820]/80">{value}</p>
      : null;
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#b78a3c]/25 bg-white shadow-[0_18px_45px_-28px_rgba(64,40,32,0.4)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#402820]/10 px-5 py-3.5">
        <div>
          <p className="text-sm font-semibold text-[#402820]">Live Personalization Preview</p>
          <p className="text-xs text-[#402820]/55">Review your text, photo, and choices before adding to bag</p>
        </div>

        <div className="flex rounded-full bg-[#faf6f0] p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setViewMode('product')}
            className={`rounded-full px-3 py-1 transition-colors ${
              viewMode === 'product' ? 'bg-[#402820] text-[#fffaf4]' : 'text-[#402820]/60'
            }`}
          >
            Product
          </button>
          <button
            type="button"
            onClick={() => setViewMode('text')}
            className={`rounded-full px-3 py-1 transition-colors ${
              viewMode === 'text' ? 'bg-[#402820] text-[#fffaf4]' : 'text-[#402820]/60'
            }`}
          >
            Text Card
          </button>
        </div>
      </div>

      {viewMode === 'text' ? (
        <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-[#12372a] to-[#0d2a20] p-6">
          <div className="w-full max-w-sm rounded-xl border border-[#e8bd67]/45 bg-[#fffaf4] p-5 text-center shadow-xl">
            <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#8e1b32]">The Gift Shelf</p>
            <p
              className="mt-3 break-words font-display text-xl italic leading-snug"
              style={{ color: colorValue || '#402820' }}
            >
              {textValues[0] || 'Your custom personalization'}
            </p>
            {textValues.slice(1).map((line, i) => (
              <p key={i} className="mt-1.5 text-xs text-[#402820]/70">{line}</p>
            ))}
          </div>
        </div>
      ) : (
        <div className="relative aspect-[16/10] overflow-hidden bg-[#f2e8dc]">
          {productImage?.url && (
            <img src={productImage.url} alt={productName} className="h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1f130e]/60 via-transparent to-transparent" />
          <div className="absolute inset-x-4 bottom-4 rounded-xl border border-white/40 bg-[#fffaf4]/92 p-3.5 shadow-lg backdrop-blur-md">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8e1b32]">Custom details</p>
            {textValues.length > 0 ? (
              <p
                className="mt-1 break-words font-display text-lg font-semibold"
                style={{ color: colorValue || '#402820' }}
              >
                {textValues[0]}
              </p>
            ) : (
              <p className="mt-1 font-display text-base font-semibold text-[#402820]">Personalization added</p>
            )}
            {imageValue && (
              <img
                src={imageValue}
                alt="Uploaded customization preview"
                className="mt-2 h-14 w-14 rounded-lg border-2 border-white object-cover shadow"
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
            <div key={option.key} className="border-b border-[#402820]/5 pb-2.5 last:border-0 last:pb-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#402820]/45">{option.label}</p>
              {renderValue(option, value)}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PersonalizationPreview;
