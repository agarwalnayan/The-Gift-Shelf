/**
 * Editable Festive Campaign Configuration for The Gift Shelf (thegiftshelf.in).
 * Adjust copy, pricing, links, or social-proof figures here anytime.
 */
export const FESTIVE_CAMPAIGN = {
  announcement: {
    message: 'Christmas & New Year Edit is Live  •  Personalized Gifts Starting ₹399  •  Free Pan-India Shipping',
    linkText: 'Shop Now →',
    linkUrl: '/products?sort=newest',
    backgroundColor: '#5c1422',
    textColor: '#fdf6e7',
    dismissible: true,
  },
  hero: {
    badge: 'Christmas & New Year Edit  •  Personalized Gifts',
    title: 'Give a Gift That Feels Like a Hug',
    subtitle:
      'Custom-engraved keepsakes, photo frames & cozy winter hampers—crafted with their name, shipped pan-India.',
    primaryCtaLabel: 'Shop Winter Gifts',
    secondaryCtaLabel: 'Build a Hamper',
    socialProof: ['★ 4.9/5 Rated', '1,000+ Happy Gifters', 'Fast Dispatch'],
    topChipLabel: '★ Most Loved · Personal Name',
    bottomChipPriceText: 'From ₹499',
    bottomChipActionText: 'Shop',
    bottomChipFallbackTo: '/products?maxPrice=999',
    // Countdown configuration for festive offer
    countdown: {
      endTime: '2025-12-31T23:59:59.000Z', // Set to actual festive deadline
      label: 'Festive offer',
      showOnAllSlides: true,
    },
  },
  slides: [
    {
      id: 'winter-warmth',
      themeGradient: 'from-[#0b2019] via-[#123328] to-[#2b1518]',
      badge: 'Christmas & New Year Edit  •  Personalized Gifts',
      title: 'Give a Gift That Feels Like a Hug',
      subtitle:
        'Custom-engraved keepsakes, photo frames & cozy winter hampers—crafted with their name, shipped pan-India.',
      primaryCta: { label: 'Shop Winter Gifts', to: '/products?featured=true' },
      secondaryCta: { label: 'Build a Hamper', to: '#winter-hamper-builder', scrollToId: 'winter-hamper-builder' },
      socialProof: ['★ 4.9/5 Rated', '1,000+ Happy Gifters', 'Fast Dispatch'],
      quickPills: [
        { label: 'Under ₹499', to: '/products?maxPrice=499' },
        { label: 'Under ₹999', to: '/products?maxPrice=999' },
        { label: 'Personalized', to: '/products?personalization=true' },
        { label: 'Best Loved', to: '/products?featured=true' },
        { label: 'New Arrivals', to: '/products?sort=newest' },
      ],
      topChip: '★ Most Loved · Personal Name',
      bottomChip: { label: 'From ₹499', action: 'Shop', to: '/products?featured=true' },
      image: '/hero/slide-1-winter.jpg',
      imageAlt: 'Candlelit engraved walnut memory frame, personalized leather journal, and custom ceramic mug with pine sprigs',
      // Countdown config per slide (overrides hero default)
      countdown: {
        endTime: '2025-12-31T23:59:59.000Z',
        label: 'Curated festive collection',
      },
    },
    {
      id: 'personalization',
      themeGradient: 'from-[#1f1410] via-[#2f1d16] to-[#123328]',
      badge: 'Free Custom Engraving  •  Live Preview',
      title: 'Their Name. Their Story. Their Smile.',
      subtitle:
        'Turn everyday keepsakes into forever memories. Watch your custom name, initials, or photo update live before you order.',
      primaryCta: { label: 'Personalize Now', to: '/products?personalization=true' },
      secondaryCta: { label: 'Explore Keepsakes', to: '/products' },
      socialProof: ['★ 100% Handcrafted', 'Precision Engraved', 'Live Preview'],
      quickPills: [],

      topChip: '★ Live Preview Available',
      bottomChip: { label: 'Customized', action: 'Create', to: '/products?personalization=true' },
      image: '/hero/slide-2-personalize.jpg',
      imageAlt: 'Artisan hands finishing a custom-stamped tan leather notebook with a brass pen beside a walnut gift box',
      countdown: {
        endTime: '2025-12-31T23:59:59.000Z',
        label: 'Free engraving ends',
      },
    },
    {
      id: 'secret-santa',
      themeGradient: 'from-[#3a1019] via-[#5c1422] to-[#123328]',
      badge: 'Festive Secret Santa  •  Pocket-Friendly Gifts',
      title: 'Secret Santa? Solved in 60 Seconds.',
      subtitle:
        'Thoughtful, personalized picks starting under ₹499. Handcrafted, carefully boxed, and ready to make them smile.',
      primaryCta: { label: 'Shop Under ₹499', to: '/products?maxPrice=499' },
      secondaryCta: { label: 'Gifts Under ₹999', to: '/products?maxPrice=999' },
      socialProof: ['★ Under ₹499 & ₹999', 'Carefully Boxed', 'Fast Dispatch'],
      quickPills: [
        { label: 'Under ₹499', to: '/products?maxPrice=499' },
        { label: 'Under ₹999', to: '/products?maxPrice=999' },
        { label: 'Office Gifting', to: '/products?search=desk' },
        { label: 'Secret Santa', to: '/products?search=gift' },
        { label: 'New Arrivals', to: '/products?sort=newest' },
      ],
      topChip: '⚡ Ready to Gift',
      bottomChip: { label: 'Under ₹499', action: 'View All', to: '/products?maxPrice=499' },
      image: '/hero/slide-3-secret-santa.jpg',
      imageAlt: 'Three curated kraft gift boxes wrapped in crimson velvet ribbons with dried oranges and engraved keepsakes',
      countdown: {
        endTime: '2025-12-31T23:59:59.000Z',
        label: 'Secret Santa deal',
      },
    },
    {
      id: 'b2b-homestays',
      themeGradient: 'from-[#0d241c] via-[#17332a] to-[#3a261d]',
      badge: 'Homestays, Cafes & Corporate Gifts  •  Bulk Pricing',
      title: 'Gifts Your Guests Take Home—and Remember.',
      subtitle:
        'Elevate your space with custom-branded welcome mugs, coasters, fridge magnets & review QR stands. Perfect for homestays & teams.',
      primaryCta: { label: 'Explore Collections', to: '/collections' },
      secondaryCta: { label: 'Get Custom Quote', to: '/contact' },
      socialProof: ['★ Custom Logo Engraving', 'Bulk Pricing', 'Trusted by Homestays'],
      quickPills: [
        { label: 'Homestay Kits', to: '/products?search=hamper' },
        { label: 'Coasters', to: '/products?search=coaster' },
        { label: 'Branded Mugs', to: '/products?search=mug' },
        { label: 'Keyrings', to: '/products?search=keychain' },
        { label: 'Bulk Inquiry', to: '/contact' },
      ],
      topChip: '★ Homestay Favorites',
      bottomChip: { label: 'Bulk Pricing', action: 'Inquire', to: '/contact' },
      image: '/hero/slide-4-b2b.jpg',
      imageAlt: 'Boutique homestay hospitality setup with ceramic mug, engraved walnut coasters, leather keyring, and wooden stand',
      countdown: {
        endTime: '2025-12-31T23:59:59.000Z',
        label: 'Bulk pricing ends',
      },
    },
  ],
};