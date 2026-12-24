const Loader = ({ fullScreen = false }) => {
  const spinner = (
    <div className="flex flex-col items-center gap-3" role="status" aria-label="Loading">
      <div className="flex h-10 w-10 items-center justify-center border border-[#c9a35a]/[0.4]">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#402820]/[0.15] border-t-[#742029]" />
      </div>
      <span className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#402820]/[0.4]">
        The Gift Shelf
      </span>
    </div>
  );

  if (fullScreen) {
    return <div className="flex min-h-[60vh] items-center justify-center">{spinner}</div>;
  }

  return <div className="flex justify-center py-16">{spinner}</div>;
};

export default Loader;
