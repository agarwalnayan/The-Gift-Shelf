import { useMemo } from 'react';
import { HiOutlineSparkles } from 'react-icons/hi2';

const PersonalizationPreview = ({ customizationOptions, customizationValues, productImage, productName }) => {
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
      <div className="rounded-[1.75rem] border border-dashed border-[#8e1b32]/20 bg-[#fffaf4] p-6 text-center">
        <HiOutlineSparkles className="mx-auto text-[#b78a3c]" size={22} />
        <p className="mt-3 text-sm font-medium text-[#402820]/70">Your live gift preview will appear here</p>
        <p className="mt-1 text-xs text-[#402820]/45">Add a name, initials, photo, or message to see it come to life.</p>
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

  const renderValue = (option, value) => {
    if (option.type === 'image_upload' || option.type === 'multi_image_upload') {
      const urls = Array.isArray(value) ? value : [value];
      return (
        <div className="mt-2 flex flex-wrap gap-2">
          {urls.filter(Boolean).map((url, index) => (
            <img key={url} src={url} alt={`${option.label} preview ${index + 1}`} className="h-16 w-16 rounded-lg object-cover" />
          ))}
        </div>
      );
    }

    if (option.type === 'text_color') {
      return (
        <div className="mt-2 flex items-center gap-2">
          <span className="h-5 w-5 rounded-full border border-[#402820]/20" style={{ backgroundColor: value }} />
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
    <div className="overflow-hidden rounded-[1.75rem] border border-[#8e1b32]/10 bg-white shadow-[0_20px_60px_-35px_rgba(142,27,50,.45)]">
      <div className="flex items-center justify-between border-b border-[#8e1b32]/10 px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-[#402820]">Live personalization preview</p>
          <p className="text-xs text-[#402820]/50">A little glimpse of the final gift</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#166534]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#166534]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#166534]" />
          Live
        </span>
      </div>

      <div className="relative aspect-[4/3] overflow-hidden bg-[#f2e3d3]">
        {productImage?.url && <img src={productImage.url} alt={productName} className="h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-[#26130e]/50 via-transparent to-[#fffaf4]/10" />
        <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/35 bg-white/85 p-4 shadow-xl backdrop-blur-md">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8e1b32]">Made especially for you</p>
          {textValues.length > 0 ? (
            <div className="mt-2 space-y-1">
              {textValues.map((text, index) => (
                <p key={`${text}-${index}`} className="font-display text-lg font-semibold text-[#402820]">{text}</p>
              ))}
            </div>
          ) : (
            <p className="mt-2 font-display text-lg font-semibold text-[#402820]">Your personal touch</p>
          )}
          {imageValue && (
            <img src={imageValue} alt="Personalization preview" className="mt-3 h-16 w-16 rounded-xl border-2 border-white object-cover shadow-md" />
          )}
        </div>
      </div>

      <div className="space-y-4 p-5">
        {activeOptions.map((option) => {
          const value = customizationValues[option.key];
          if (!value && value !== false && value !== 0) return null;
          return (
            <div key={option.key} className="border-b border-[#402820]/5 pb-3 last:border-0 last:pb-0">
              <p className="text-xs font-medium uppercase tracking-wide text-[#402820]/45">{option.label}</p>
              {renderValue(option, value)}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PersonalizationPreview;
