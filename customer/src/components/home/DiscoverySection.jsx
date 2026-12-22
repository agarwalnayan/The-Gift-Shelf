import SectionHeader from './framework/SectionHeader.jsx';

/**
 * DiscoverySection - Reusable layout for discovery sections
 * Used by Recipient, Occasion, and Budget sections
 * Provides consistent header and grid layout
 */
const DiscoverySection = ({ title, subtitle, children, layout = 'grid', className = '' }) => {
  const layoutStyles = {
    grid: 'grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5',
    carousel: 'grid grid-cols-2 gap-4 sm:flex sm:flex-wrap sm:justify-center sm:gap-6',
    budget: 'grid grid-cols-1 gap-4 min-[480px]:grid-cols-3 sm:gap-6 lg:gap-8',
  };

  return (
    <>
      <SectionHeader
        title={title}
        subtitle={subtitle}
      />

      <div className={layoutStyles[layout] || layoutStyles.grid}>
        {children}
      </div>
    </>
  );
};

export default DiscoverySection;
