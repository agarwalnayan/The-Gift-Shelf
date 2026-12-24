import { HiChevronLeft, HiChevronRight } from 'react-icons/hi2';

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (!totalPages || totalPages <= 1) return null;

  const pages = [];
  const addPage = (p) => {
    if (p >= 1 && p <= totalPages && !pages.includes(p)) pages.push(p);
  };

  addPage(1);
  if (page > 3) pages.push('…');
  for (let p = page - 1; p <= page + 1; p += 1) addPage(p);
  if (page < totalPages - 2) pages.push('…');
  addPage(totalPages);

  return (
    <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className="flex h-10 w-10 items-center justify-center border border-[#402820]/[0.15] text-[#402820]/[0.6] transition-colors hover:border-[#742029] hover:text-[#742029] disabled:pointer-events-none disabled:opacity-30"
      >
        <HiChevronLeft size={17} />
      </button>

      {pages.map((p, index) =>
        p === '…' ? (
          <span key={`ellipsis-${index}`} className="px-2 text-sm text-[#402820]/[0.4]">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
            className={`flex h-10 min-w-[2.5rem] items-center justify-center px-3 text-[12px] font-medium transition-colors ${
              p === page
                ? 'bg-[#742029] text-[#fffaf4]'
                : 'border border-[#402820]/[0.15] text-[#402820]/[0.7] hover:border-[#742029] hover:text-[#742029]'
            }`}
          >
            {p}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className="flex h-10 w-10 items-center justify-center border border-[#402820]/[0.15] text-[#402820]/[0.6] transition-colors hover:border-[#742029] hover:text-[#742029] disabled:pointer-events-none disabled:opacity-30"
      >
        <HiChevronRight size={17} />
      </button>
    </nav>
  );
};

export default Pagination;
