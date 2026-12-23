// Toggleable homepage sections surfaced in both the Homepage Builder tab
// and the Marketing "General" overview tab. Kept in one place so the two
// screens can never drift out of sync with each other.
// Keys must match the section gates in
// customer/src/components/home/framework/HomepageRenderer.jsx.
export const HOMEPAGE_SECTIONS = [
  { key: 'trustStrip', label: 'Trust Strip', description: 'Badges bar under the hero' },
  { key: 'featuredProducts', label: 'Featured Products', description: 'Hand-picked featured products' },
  { key: 'featuredCategories', label: 'Featured Categories', description: 'Shop by category tiles' },
  { key: 'featuredRecipients', label: 'Featured Recipients', description: 'Gift ideas by recipient' },
  { key: 'featuredOccasions', label: 'Featured Occasions', description: 'Gift ideas by occasion' },
  { key: 'budgetCollections', label: 'Budget Collections', description: 'Shop by price range' },
  { key: 'newArrivals', label: 'New Arrivals', description: 'Recently added products' },
  { key: 'promoBanner', label: 'Promo Banner', description: 'Promotional banner strip' },
  { key: 'instagramFeed', label: 'Instagram Feed', description: 'Social media integration' },
  { key: 'whyChoose', label: 'Why Choose Us', description: 'Value proposition section' },
  { key: 'trustSection', label: 'Trust Section', description: 'Testimonials and reassurance' },
];
