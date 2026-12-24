const EmptyState = ({ title, description, action, illustration }) => {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
      {illustration && <div className="mb-6">{illustration}</div>}
      <h3 className="font-display text-[1.65rem] font-medium leading-tight tracking-[-0.015em] text-[#2a1d17]">
        {title}
      </h3>
      {description && <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-[#402820]/[0.6]">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
};

export default EmptyState;
