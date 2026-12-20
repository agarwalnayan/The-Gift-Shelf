/**
 * HomeSection - Reusable section wrapper for homepage
 * Warm ivory, cream, and subtle pine surfaces aligned with TGS brand identity.
 */
const HomeSection = ({ children, background = 'white', className = '' }) => {
  const backgroundStyles = {
    white: 'bg-[#fffaf4]',
    warm: 'bg-gradient-to-b from-[#f6f0e6] to-[#faf6f0]',
    pine: 'bg-[#f2f6f3]',
  };

  return (
    <section className={`${backgroundStyles[background] || backgroundStyles.white} ${className}`}>
      <div className="container-tgs py-9 sm:py-12 lg:py-14">
        {children}
      </div>
    </section>
  );
};

export default HomeSection;
