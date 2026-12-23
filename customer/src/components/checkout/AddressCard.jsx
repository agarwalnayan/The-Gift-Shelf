import { HiOutlinePencil, HiOutlineTrash, HiCheckCircle } from 'react-icons/hi2';

const AddressCard = ({ address, isSelected, onSelect, onEdit, onDelete }) => {
  return (
    <div
      className={`relative w-full overflow-hidden break-words rounded-[1.5rem] border p-4 text-left transition-all ${
        isSelected
          ? 'border-[#12372a] bg-[#f2f7f3] shadow-[0_18px_40px_-30px_rgba(18,55,42,0.6)]'
          : 'border-[#402820]/10 bg-white hover:border-[#402820]/25'
      }`}
    >
      {isSelected && (
        <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-[#12372a] text-[#fffaf4]">
          <HiCheckCircle size={15} aria-hidden="true" />
        </span>
      )}

      {/* Selection control is a real button; edit/delete are siblings, not
          nested inside it, so keyboard and assistive tech work correctly. */}
      <button
        type="button"
        onClick={() => onSelect(address._id)}
        aria-pressed={Boolean(isSelected)}
        className="block w-full rounded-lg text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a35a] focus-visible:ring-offset-2"
      >
        <div className="flex items-center gap-2 pr-8">
          <span className="rounded-full bg-[#faf5ec] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#402820]/60">
            {address.label}
          </span>
          {address.isDefault && (
            <span className="rounded-full bg-[#f3d59b]/45 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6b4a1c]">
              Default
            </span>
          )}
        </div>

        <p className="mt-2.5 text-sm font-semibold text-[#2a1d17]">{address.fullName}</p>
        <p className="mt-1 text-sm leading-relaxed text-[#402820]/65">
          {address.line1}
          {address.line2 && `, ${address.line2}`}, {address.city}, {address.state} {address.postalCode}
        </p>
        <p className="mt-0.5 text-sm text-[#402820]/65">Phone: {address.phone}</p>
      </button>

      <div className="mt-3 flex gap-4 border-t border-[#402820]/10 pt-3">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onEdit(address);
          }}
          className="flex items-center gap-1 text-xs font-medium text-[#402820]/55 transition-colors hover:text-[#12372a]"
        >
          <HiOutlinePencil size={14} aria-hidden="true" />
          Edit
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDelete(address._id);
          }}
          className="flex items-center gap-1 text-xs font-medium text-[#402820]/55 transition-colors hover:text-[#8e1b32]"
        >
          <HiOutlineTrash size={14} aria-hidden="true" />
          Delete
        </button>
      </div>
    </div>
  );
};

export default AddressCard;
