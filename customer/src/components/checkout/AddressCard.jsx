import { HiOutlinePencil, HiOutlineTrash, HiCheckCircle } from 'react-icons/hi2';

const AddressCard = ({ address, isSelected, onSelect, onEdit, onDelete }) => {
  return (
    <div
      className={`relative w-full overflow-hidden break-words border p-4 text-left transition-colors ${
        isSelected
          ? 'border-[#12372a] bg-[#f2f6f3]'
          : 'border-[#402820]/[0.12] bg-[#fffdf8] hover:border-[#402820]/[0.3]'
      }`}
    >
      {isSelected && (
        <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center bg-[#12372a] text-[#fffaf4]">
          <HiCheckCircle size={14} aria-hidden="true" />
        </span>
      )}

      <button
        type="button"
        onClick={() => onSelect(address._id)}
        aria-pressed={Boolean(isSelected)}
        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a35a]/[0.5] focus-visible:ring-offset-2"
      >
        <div className="flex items-center gap-2 pr-8">
          <span className="border border-[#402820]/[0.15] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#402820]/[0.6]">
            {address.label}
          </span>
          {address.isDefault && (
            <span className="border border-[#c9a35a]/[0.4] bg-[#fbf5ea] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#8a5a1c]">
              Default
            </span>
          )}
        </div>

        <p className="mt-2.5 text-sm font-semibold text-[#2a1d17]">{address.fullName}</p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-[#402820]/[0.65]">
          {address.line1}
          {address.line2 && `, ${address.line2}`}, {address.city}, {address.state} {address.postalCode}
        </p>
        <p className="mt-0.5 text-[12.5px] text-[#402820]/[0.65]">Phone: {address.phone}</p>
      </button>

      <div className="mt-3 flex gap-4 border-t border-[#402820]/[0.1] pt-3">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onEdit(address);
          }}
          className="flex items-center gap-1 text-[11px] font-medium text-[#402820]/[0.55] transition-colors hover:text-[#12372a]"
        >
          <HiOutlinePencil size={13} aria-hidden="true" />
          Edit
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDelete(address._id);
          }}
          className="flex items-center gap-1 text-[11px] font-medium text-[#402820]/[0.55] transition-colors hover:text-[#8e1b32]"
        >
          <HiOutlineTrash size={13} aria-hidden="true" />
          Delete
        </button>
      </div>
    </div>
  );
};

export default AddressCard;
