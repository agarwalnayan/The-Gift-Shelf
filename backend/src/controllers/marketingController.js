import Banner from '../models/Banner.js';
import BudgetCollection from '../models/BudgetCollection.js';
import Festival from '../models/Festival.js';
import SiteSettings from '../models/SiteSettings.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import CatalogMaster from '../models/CatalogMaster.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import { uploadImage, deleteImage } from '../services/cloudinaryService.js';

const isAdminUser = (req) => Boolean(req.user && ['admin', 'superadmin'].includes(req.user.role));

/* =========================================================================
 * BANNERS (Hero Banner Management + Promotional Banner Management)
 * ========================================================================= */

export const createBanner = asyncHandler(async (req, res) => {
  const {
    type,
    title,
    subtitle,
    description,
    destinationUrl,
    displayOrder,
    isActive,
    startDate,
    endDate,
  } = req.body;

  let image = { url: '', publicId: '' };
  let mobileImage = { url: '', publicId: '' };

  if (req.files?.image?.[0]) {
    image = await uploadImage(req.files.image[0].buffer, 'tgs/marketing/banners');
  }

  if (req.files?.mobileImage?.[0]) {
    mobileImage = await uploadImage(req.files.mobileImage[0].buffer, 'tgs/marketing/banners');
  }

  // Auto-generate display order if not provided
  let finalDisplayOrder = displayOrder;

  if (finalDisplayOrder === undefined || finalDisplayOrder === null || finalDisplayOrder === '') {
    const lastBanner = await Banner.findOne({
      type,
      isDeleted: { $ne: true },
    }).sort({ displayOrder: -1 });

    finalDisplayOrder = lastBanner
      ? lastBanner.displayOrder + 1
      : 1;
  }

  const banner = await Banner.create({
    type,
    title,
    subtitle,
    description,
    destinationUrl,
    displayOrder: Number(finalDisplayOrder),
    isActive: isActive ?? true,
    startDate: startDate || null,
    endDate: endDate || null,
    image,
    mobileImage,
    createdBy: req.user._id,
    updatedBy: req.user._id,
  });

  res
    .status(201)
    .json(new ApiResponse(201, { banner }, 'Banner created successfully'));
});
export const getBanners = asyncHandler(async (req, res) => {
  const privileged = isAdminUser(req);
  const { type } = req.query;

  if (!type || !['hero', 'promo'].includes(type)) {
    throw new ApiError(400, 'A valid banner type (hero or promo) is required');
  }

  const filter = privileged ? { type, isDeleted: { $ne: true } } : Banner.liveFilter(type);

  const banners = await Banner.find(filter).sort({
    displayOrder: 1,
    createdAt: 1,
  });
  res.status(200).json(new ApiResponse(200, { banners, count: banners.length }, 'Banners fetched successfully'));
});

export const updateBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
  if (!banner) throw new ApiError(404, 'Banner not found');

  const { type, title, subtitle, description, destinationUrl, displayOrder, isActive, startDate, endDate, removeImage, removeMobileImage } =
    req.body;

  if (req.files?.image?.[0]) {
    await deleteImage(banner.image?.publicId);
    banner.image = await uploadImage(req.files.image[0].buffer, 'tgs/marketing/banners');
  } else if (removeImage === true || removeImage === 'true') {
    await deleteImage(banner.image?.publicId);
    banner.image = { url: '', publicId: '' };
  }

  if (req.files?.mobileImage?.[0]) {
    await deleteImage(banner.mobileImage?.publicId);
    banner.mobileImage = await uploadImage(req.files.mobileImage[0].buffer, 'tgs/marketing/banners');
  } else if (removeMobileImage === true || removeMobileImage === 'true') {
    await deleteImage(banner.mobileImage?.publicId);
    banner.mobileImage = { url: '', publicId: '' };
  }

  if (type !== undefined) banner.type = type;
  if (title !== undefined) banner.title = title;
  if (subtitle !== undefined) banner.subtitle = subtitle;
  if (description !== undefined) banner.description = description;
  if (destinationUrl !== undefined) banner.destinationUrl = destinationUrl;
  if (displayOrder !== undefined && displayOrder !== '') banner.displayOrder = Number(displayOrder);
  if (isActive !== undefined) banner.isActive = isActive;
  if (startDate !== undefined) banner.startDate = startDate || null;
  if (endDate !== undefined) banner.endDate = endDate || null;

  banner.updatedBy = req.user._id;
  await banner.save();

  res.status(200).json(new ApiResponse(200, { banner }, 'Banner updated successfully'));
});

export const updateBannerStatus = asyncHandler(async (req, res) => {
  const banner = await Banner.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
  if (!banner) throw new ApiError(404, 'Banner not found');

  banner.isActive = req.body.isActive;
  banner.updatedBy = req.user._id;
  await banner.save();

  res.status(200).json(new ApiResponse(200, { banner }, 'Banner status updated successfully'));
});

export const reorderBanners = asyncHandler(async (req, res) => {
  const { items } = req.body;
  const ids = items.map((item) => item.id);

  const existingCount = await Banner.countDocuments({ _id: { $in: ids }, isDeleted: { $ne: true } });
  if (existingCount !== ids.length) throw new ApiError(404, 'One or more banners could not be found');

  const bulkOps = items.map((item) => ({
    updateOne: {
      filter: { _id: item.id },
      update: { $set: { displayOrder: item.displayOrder, updatedBy: req.user._id } },
    },
  }));
  await Banner.bulkWrite(bulkOps);

  const banners = await Banner.find({ _id: { $in: ids } }).sort({
    displayOrder: 1,
    createdAt: 1,
  });
  res.status(200).json(new ApiResponse(200, { banners }, 'Banner order updated successfully'));
});

export const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
  if (!banner) throw new ApiError(404, 'Banner not found');

  banner.isDeleted = true;
  banner.isActive = false;
  banner.deletedAt = new Date();
  banner.updatedBy = req.user._id;
  await banner.save();

  res.status(200).json(new ApiResponse(200, null, 'Banner moved to trash successfully'));
});

export const permanentlyDeleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findById(req.params.id);
  if (!banner) throw new ApiError(404, 'Banner not found');

  await Promise.all([deleteImage(banner.image?.publicId), deleteImage(banner.mobileImage?.publicId)]);
  await banner.deleteOne();

  res.status(200).json(new ApiResponse(200, null, 'Banner permanently deleted'));
});

/* =========================================================================
 * FEATURED ITEMS (Featured Recipient + Featured Occasion sections)
 * MIGRATED: Now uses CatalogMaster with showOnHomepage and homepageDisplayOrder.
 * These endpoints maintain the same API signature for backward compatibility
 * with the admin panel, but operate on CatalogMaster records.
 * ========================================================================= */

export const createFeaturedItem = asyncHandler(async (req, res) => {
  // DEPRECATED: Use CatalogMaster UI to create entries, then toggle showOnHomepage
  throw new ApiError(400, 'Create entries via Catalog Master, then toggle "Show on Homepage"');
});

export const getFeaturedItems = asyncHandler(async (req, res) => {
  const { type } = req.query;

  if (!type || !['recipient', 'occasion'].includes(type)) {
    throw new ApiError(400, 'A valid featured item type (recipient or occasion) is required');
  }

  // Get all CatalogMaster entries of this type
  const allItems = await CatalogMaster.find({ type, isActive: true }).sort({ displayOrder: 1, name: 1 });

  // Separate featured and non-featured
  const featured = allItems.filter(item => item.showOnHomepage).sort((a, b) => a.homepageDisplayOrder - b.homepageDisplayOrder);
  const nonFeatured = allItems.filter(item => !item.showOnHomepage);

  res.status(200).json(new ApiResponse(200, { items: featured, allItems, count: featured.length }, 'Featured items fetched successfully'));
});

export const updateFeaturedItem = asyncHandler(async (req, res) => {
  const item = await CatalogMaster.findById(req.params.id);
  if (!item) throw new ApiError(404, 'CatalogMaster item not found');

  const { showOnHomepage, homepageDisplayOrder } = req.body;

  if (showOnHomepage !== undefined) item.showOnHomepage = showOnHomepage;
  if (homepageDisplayOrder !== undefined && homepageDisplayOrder !== '') item.homepageDisplayOrder = Number(homepageDisplayOrder);

  item.updatedBy = req.user._id;
  await item.save();

  res.status(200).json(new ApiResponse(200, { item }, 'Featured item updated successfully'));
});

export const updateFeaturedItemStatus = asyncHandler(async (req, res) => {
  const item = await CatalogMaster.findById(req.params.id);
  if (!item) throw new ApiError(404, 'CatalogMaster item not found');

  item.showOnHomepage = req.body.isActive;
  item.updatedBy = req.user._id;
  await item.save();

  res.status(200).json(new ApiResponse(200, { item }, 'Featured item status updated successfully'));
});

export const reorderFeaturedItems = asyncHandler(async (req, res) => {
  const { items } = req.body;
  const ids = items.map((item) => item.id);

  const existingCount = await CatalogMaster.countDocuments({ _id: { $in: ids } });
  if (existingCount !== ids.length) throw new ApiError(404, 'One or more featured items could not be found');

  const bulkOps = items.map((item) => ({
    updateOne: {
      filter: { _id: item.id },
      update: { $set: { homepageDisplayOrder: item.displayOrder, updatedBy: req.user._id } },
    },
  }));
  await CatalogMaster.bulkWrite(bulkOps);

  const updated = await CatalogMaster.find({ _id: { $in: ids } }).sort({ homepageDisplayOrder: 1 });
  res.status(200).json(new ApiResponse(200, { items: updated }, 'Featured item order updated successfully'));
});

export const deleteFeaturedItem = asyncHandler(async (req, res) => {
  const item = await CatalogMaster.findById(req.params.id);
  if (!item) throw new ApiError(404, 'CatalogMaster item not found');

  // Soft delete from homepage by toggling showOnHomepage
  item.showOnHomepage = false;
  item.updatedBy = req.user._id;
  await item.save();

  res.status(200).json(new ApiResponse(200, null, 'Featured item removed successfully'));
});

/* =========================================================================
 * BUDGET COLLECTIONS (fixed 3 tiers: Under 499 / 500-999 / Premium)
 * ========================================================================= */

export const getBudgetCollections = asyncHandler(async (req, res) => {
  const privileged = isAdminUser(req);
  const filter = privileged ? {} : { isActive: true };

  let collections = await BudgetCollection.find(filter).sort({ displayOrder: 1 });

  // Seed defaults on first admin visit so the 3 tiers always exist to edit.
  if (privileged && collections.length === 0) {
    await BudgetCollection.insertMany(BudgetCollection.DEFAULT_TIERS);
    collections = await BudgetCollection.find({}).sort({ displayOrder: 1 });
  }

  res
    .status(200)
    .json(new ApiResponse(200, { collections, count: collections.length }, 'Budget collections fetched successfully'));
});

export const upsertBudgetCollection = asyncHandler(async (req, res) => {
  const { tier } = req.params;
  if (!BudgetCollection.DEFAULT_TIERS.some((t) => t.tier === tier)) {
    throw new ApiError(400, 'Invalid budget collection tier');
  }

  const { label, description, minPrice, maxPrice, displayOrder, isActive } = req.body;

  let collection = await BudgetCollection.findOne({ tier });
  if (!collection) {
    const defaults = BudgetCollection.DEFAULT_TIERS.find((t) => t.tier === tier);
    collection = new BudgetCollection(defaults);
  }

  if (req.files?.image?.[0]) {
    await deleteImage(collection.image?.publicId);
    collection.image = await uploadImage(req.files.image[0].buffer, 'tgs/marketing/budget');
  }

  if (label !== undefined) collection.label = label;
  if (description !== undefined) collection.description = description;
  if (minPrice !== undefined && minPrice !== '') collection.minPrice = Number(minPrice);
  if (maxPrice !== undefined) collection.maxPrice = maxPrice === '' ? null : Number(maxPrice);
  if (displayOrder !== undefined && displayOrder !== '') collection.displayOrder = Number(displayOrder);
  if (isActive !== undefined) collection.isActive = isActive;

  collection.updatedBy = req.user._id;
  await collection.save();

  res.status(200).json(new ApiResponse(200, { collection }, 'Budget collection updated successfully'));
});

/* =========================================================================
 * SITE SETTINGS (Announcement Bar + Welcome Popup)
 * ========================================================================= */

export const getSiteSettings = asyncHandler(async (req, res) => {
  const settings = await SiteSettings.getSingleton();
  res.status(200).json(new ApiResponse(200, { settings }, 'Site settings fetched successfully'));
});

export const updateSiteSettings = asyncHandler(async (req, res) => {
  const settings = await SiteSettings.getSingleton();

  // Update global config if provided
  if (req.body.globalConfig) {
    settings.globalConfig = { ...settings.globalConfig.toObject(), ...req.body.globalConfig };
  }

  // Update homepage config if provided
  // homepageConfig is a Mixed field (plain object), so it has no .toObject()
  if (req.body.homepageConfig) {
    settings.homepageConfig = { ...settings.homepageConfig, ...req.body.homepageConfig };
  }

  // Update announcement bar if provided
  if (req.body.announcementBar) {
    settings.announcementBar = { ...settings.announcementBar.toObject(), ...req.body.announcementBar };
  }

  // Update welcome popup if provided
  if (req.body.welcomePopup) {
    settings.welcomePopup = { ...settings.welcomePopup.toObject(), ...req.body.welcomePopup };
  }

  // Update commerce settings if provided
  if (req.body.commerce) {
    settings.commerce = { ...settings.commerce.toObject(), ...req.body.commerce };
  }

  settings.updatedBy = req.user._id;
  await settings.save();

  res.status(200).json(new ApiResponse(200, { settings }, 'Site settings updated successfully'));
});

export const updateAnnouncementBar = asyncHandler(async (req, res) => {
  const settings = await SiteSettings.getSingleton();
  settings.announcementBar = { ...settings.announcementBar.toObject(), ...req.body };
  settings.updatedBy = req.user._id;
  await settings.save();

  res
    .status(200)
    .json(new ApiResponse(200, { announcementBar: settings.announcementBar }, 'Announcement bar updated successfully'));
});

export const updateCommerceSettings = asyncHandler(async (req, res) => {
  const settings = await SiteSettings.getSingleton();
  const {
    freeShippingThreshold,
    shippingCharge,
    whatsappCharge,
    whatsappNumber,
    checkoutMessage,
    paymentOptions,
    returnPolicy,
    replacementPolicy,
  } = req.body;

  const current = settings.commerce.toObject();

  settings.commerce = {
    ...current,
    ...(freeShippingThreshold !== undefined && { freeShippingThreshold }),
    ...(shippingCharge !== undefined && { shippingCharge }),
    ...(whatsappCharge !== undefined && { whatsappCharge }),
    ...(whatsappNumber !== undefined && { whatsappNumber }),
    ...(checkoutMessage !== undefined && { checkoutMessage }),
    ...(returnPolicy !== undefined && { returnPolicy }),
    ...(replacementPolicy !== undefined && { replacementPolicy }),
    ...(paymentOptions !== undefined && {
      paymentOptions: { ...current.paymentOptions, ...paymentOptions },
    }),
  };

  settings.updatedBy = req.user._id;
  await settings.save();

  res.status(200).json(new ApiResponse(200, { commerce: settings.commerce }, 'Checkout settings updated successfully'));
});

export const updateWelcomePopup = asyncHandler(async (req, res) => {
  const settings = await SiteSettings.getSingleton();
  const { enabled, title, description, ctaText, ctaLink, delaySeconds, showOncePerSession, removeImage } = req.body;

  if (req.files?.image?.[0]) {
    await deleteImage(settings.welcomePopup.image?.publicId);
    settings.welcomePopup.image = await uploadImage(req.files.image[0].buffer, 'tgs/marketing/popup');
  } else if (removeImage === true || removeImage === 'true') {
    await deleteImage(settings.welcomePopup.image?.publicId);
    settings.welcomePopup.image = { url: '', publicId: '' };
  }

  if (enabled !== undefined) settings.welcomePopup.enabled = enabled;
  if (title !== undefined) settings.welcomePopup.title = title;
  if (description !== undefined) settings.welcomePopup.description = description;
  if (ctaText !== undefined) settings.welcomePopup.ctaText = ctaText;
  if (ctaLink !== undefined) settings.welcomePopup.ctaLink = ctaLink;
  if (delaySeconds !== undefined) settings.welcomePopup.delaySeconds = delaySeconds;
  if (showOncePerSession !== undefined) settings.welcomePopup.showOncePerSession = showOncePerSession;

  settings.updatedBy = req.user._id;
  await settings.save();

  res.status(200).json(new ApiResponse(200, { welcomePopup: settings.welcomePopup }, 'Welcome popup updated successfully'));
});

/* =========================================================================
 * HOMEPAGE AGGREGATOR
 * Single public endpoint bundling every marketing section the storefront
 * homepage needs, fetched in parallel server-side. This replaces what would
 * otherwise be 7 separate client requests on every homepage load (the
 * source of the duplicate-request / 429 issue), cutting it to exactly 1.
 * ========================================================================= */
export const getHomepageContent = asyncHandler(async (req, res) => {

  const activeFestival = await Festival.findOne({
    enabled: true,
    isActive: true,
    startDate: { $lte: new Date() },
    endDate: { $gte: new Date() },
    $nor: [
      { slug: /^raksha/i },
      { name: /^raksha/i },
      { name: /^rakhi/i },
    ],
  })
    .sort({ displayOrder: 1 })
    .populate("heroBanners");

  // Get featured sections from active festival, filter by isActive and sort by displayOrder
  const featuredSections = activeFestival?.featuredSections
    ? activeFestival.featuredSections
        .filter((section) => section.isActive)
        .sort((a, b) => a.displayOrder - b.displayOrder)
    : [];

  const [heroBanners, promoBanners, featuredRecipients, featuredOccasions, allActiveCollections, budgetCollections, featuredCategories, featuredProducts, newArrivals, settings] =
    await Promise.all([
      activeFestival?.heroBanners?.length
        ? activeFestival.heroBanners.filter(
          (banner) => banner.isActive && !banner.isDeleted
        )
        : Banner.find(Banner.liveFilter("hero")).sort({
          displayOrder: 1,
          createdAt: 1,
        }),

      Banner.find(Banner.liveFilter("promo")).sort({
        displayOrder: 1,
        createdAt: 1,
      }),
      CatalogMaster.find({ type: 'recipient', isActive: true, showOnHomepage: true })
        .sort({ homepageDisplayOrder: 1 })
        .limit(6),
      CatalogMaster.find({ type: 'occasion', isActive: true, showOnHomepage: true })
        .sort({ homepageDisplayOrder: 1 })
        .limit(6),
      CatalogMaster.find({ type: 'collection', isActive: true })
        .sort({ showOnHomepage: -1, homepageDisplayOrder: 1, displayOrder: 1, name: 1 })
        .limit(30),
      BudgetCollection.find({ isActive: true }).sort({ displayOrder: 1 }),
      Category.find({ isActive: true, isDeleted: { $ne: true }, showOnHomepage: true })
        .sort({ displayOrder: 1 })
        .limit(6),
      Product.find({
        isActive: true,
        isDeleted: { $ne: true },
        isFeatured: true,
        publishStatus: 'published',
        occasion: { $nin: ['Raksha Bandhan'] },
      })
        .sort({ displayOrder: 1, createdAt: -1 })
        .limit(8)
        .populate('category', 'name slug'),
      Product.find({
        isActive: true,
        isDeleted: { $ne: true },
        publishStatus: 'published',
        occasion: { $nin: ['Raksha Bandhan'] },
      })
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('category', 'name slug'),
      SiteSettings.getSingleton(),
    ]);

  const collectionPreviewProducts = allActiveCollections.length > 0
    ? await Product.find({
        collections: { $in: allActiveCollections.map((collection) => collection._id) },
        isActive: true,
        isDeleted: { $ne: true },
        publishStatus: 'published',
        occasion: { $nin: ['Raksha Bandhan'] },
      })
        .sort({ isFeatured: -1, displayOrder: 1, createdAt: -1 })
        .select('name collections images category tags recipient occasion isFeatured customizationOptions')
        .populate('category', 'name slug')
        .lean()
    : [];

  const STOP_WORDS = new Set(['for', 'and', 'the', 'under', 'above', 'over', 'gifts', 'gift', 'with', 'all', 'our', 'of', 'in', 'to']);

  const extractKeywords = (text = '') =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]+/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

  const getProductImageCandidates = (product) => {
    const imgs = Array.isArray(product?.images) ? [...product.images] : [];
    // Prefer primary image first, then lower order, avoiding alternate "back side" shots
    imgs.sort((a, b) => {
      const aBack = /back[\s_-]?side|\bback\b/i.test(a?.url || '') ? 1 : 0;
      const bBack = /back[\s_-]?side|\bback\b/i.test(b?.url || '') ? 1 : 0;
      if (aBack !== bBack) return aBack - bBack;
      const aPrimary = a?.isPrimary ? 0 : 1;
      const bPrimary = b?.isPrimary ? 0 : 1;
      if (aPrimary !== bPrimary) return aPrimary - bPrimary;
      return (a?.order ?? 0) - (b?.order ?? 0);
    });
    return imgs.map((img) => img?.url).filter(Boolean);
  };

  const scoreProductForCollection = (product, collection) => {
    const collectionText = `${collection.name || ''} ${collection.slug || ''}`.toLowerCase();
    const keywords = extractKeywords(collectionText);

    const productName = (product.name || '').toLowerCase();
    const categoryName = (product.category?.name || '').toLowerCase();
    const tags = (product.tags || []).map((t) => String(t).toLowerCase());
    const recipients = (product.recipient || []).map((r) => String(r).toLowerCase());
    const occasions = (product.occasion || []).map((o) => String(o).toLowerCase());
    const haystack = [productName, categoryName, ...tags, ...recipients, ...occasions].join(' ');

    let score = 0;

    // Direct keyword overlap
    for (const kw of keywords) {
      if (recipients.some((r) => r.includes(kw))) score += 5;
      if (occasions.some((o) => o.includes(kw))) score += 4;
      if (categoryName.includes(kw)) score += 4;
      if (tags.some((t) => t.includes(kw))) score += 3;
      if (productName.includes(kw)) score += 2.5;
    }

    // Gendered / thematic relevance guards
    const isHer = /\b(her|women|woman|sister|mother|wife|girlfriend|mom)\b/.test(collectionText);
    const isHim = /\b(him|men|man|brother|father|husband|boyfriend|dad)\b/.test(collectionText);
    const prodHasHer = /\b(her|women|woman|sister|mother|wife|girlfriend|mom|jewel|bracelet|earring|clutch|scarf|candle|floral|rose|cosmetic|vanity|pendant)\b/.test(haystack);
    const prodHasHim = /\b(him|men|man|brother|father|husband|boyfriend|dad|bearded|groom|shav|cufflink|tie|bow tie|men's|mens)\b/.test(haystack);

    if (isHer) {
      if (prodHasHer) score += 6;
      if (prodHasHim && !prodHasHer) score -= 7;
    }
    if (isHim) {
      if (prodHasHim) score += 6;
      if (prodHasHer && !prodHasHim) score -= 7;
    }

    if (/\b(travel|everyday)\b/.test(collectionText)) {
      if (/\b(travel|passport|luggage|bottle|tumbler|flask|pouch|tote|sling|bag|organizer|keychain|everyday|carry)\b/.test(haystack)) {
        score += 6;
      }
    }
    if (/\b(hamper|luxury)\b/.test(collectionText)) {
      if (/\b(hamper|combo|basket|gift\s*set|curated|luxury|box|kit)\b/.test(haystack)) {
        score += 6;
      }
    }
    if (/\b(executive|office|corporate|desk|work)\b/.test(collectionText)) {
      if (/\b(executive|office|desk|diary|journal|notebook|pen|card\s*holder|stationery|planner|portfolio|laptop)\b/.test(haystack)) {
        score += 6;
      }
    }
    if (/\b(personaliz|personalis)\b/.test(collectionText)) {
      if ((product.customizationOptions || []).some((opt) => opt.isEnabled)) {
        score += 5;
      }
    }

    // Prefer products exclusive to fewer collections so popular items don't dominate everything
    const membershipCount = Math.max(1, (product.collections || []).length);
    score += 3 / membershipCount;

    if (product.isFeatured) score += 0.75;

    return score;
  };

  // Pre-group products by collection
  const collectionBuckets = allActiveCollections.map((collection) => {
    const collectionId = collection._id.toString();
    const products = collectionPreviewProducts.filter((product) =>
      product.collections.some((id) => id.toString() === collectionId)
    );
    return { collection, products };
  });

  // Reserve explicitly uploaded collection cover images first
  const usedImageUrls = new Set();
  const usedProductIds = new Set();
  for (const { collection } of collectionBuckets) {
    if (collection.image?.url) {
      usedImageUrls.add(collection.image.url);
    }
  }

  // Assign unique cover images starting from smallest (most constrained) collections
  const orderedIndices = collectionBuckets
    .map((bucket, idx) => ({ idx, size: bucket.products.length, hasCover: Boolean(bucket.collection.image?.url) }))
    .sort((a, b) => Number(a.hasCover) - Number(b.hasCover) || a.size - b.size);

  const chosenPreviewMap = new Map();

  for (const { idx } of orderedIndices) {
    const { collection, products } = collectionBuckets[idx];
    if (products.length === 0) {
      chosenPreviewMap.set(idx, []);
      continue;
    }

    const ranked = products
      .map((product) => ({
        product,
        score: scoreProductForCollection(product, collection),
        urls: getProductImageCandidates(product),
      }))
      .filter((entry) => entry.urls.length > 0)
      .sort((a, b) => b.score - a.score);

    let chosenUrl = null;
    let chosenProductId = null;

    if (!collection.image?.url) {
      // 1st priority: highest-scoring product with an unused image AND unused product ID
      const bestUnusedBoth = ranked.find(
        (entry) =>
          !usedProductIds.has(entry.product._id.toString()) &&
          entry.urls.some((url) => !usedImageUrls.has(url))
      );
      if (bestUnusedBoth) {
        chosenUrl = bestUnusedBoth.urls.find((url) => !usedImageUrls.has(url));
        chosenProductId = bestUnusedBoth.product._id.toString();
      } else {
        // 2nd priority: any unused image URL inside this collection
        const bestUnusedImg = ranked.find((entry) => entry.urls.some((url) => !usedImageUrls.has(url)));
        if (bestUnusedImg) {
          chosenUrl = bestUnusedImg.urls.find((url) => !usedImageUrls.has(url));
          chosenProductId = bestUnusedImg.product._id.toString();
        } else if (ranked[0]) {
          // Final fallback: collection genuinely has only shared images
          chosenUrl = ranked[0].urls[0];
          chosenProductId = ranked[0].product._id.toString();
        }
      }

      if (chosenUrl) usedImageUrls.add(chosenUrl);
      if (chosenProductId) usedProductIds.add(chosenProductId);
    }

    // Build preview list: chosen unique cover first, then distinct alternates
    const previews = [];
    if (chosenUrl) previews.push(chosenUrl);
    for (const entry of ranked) {
      for (const url of entry.urls) {
        if (!previews.includes(url)) previews.push(url);
        if (previews.length >= 3) break;
      }
      if (previews.length >= 3) break;
    }

    chosenPreviewMap.set(idx, previews);
  }

  const allCollectionsWithPreviews = collectionBuckets.map(({ collection, products }, idx) => {
    const collectionObject = collection.toObject();
    collectionObject.productCount = products.length;
    collectionObject.previewImages = chosenPreviewMap.get(idx) || [];
    return collectionObject;
  });

  const featuredCollections = allCollectionsWithPreviews
    .filter((collection) => collection.showOnHomepage)
    .slice(0, 12);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        heroBanners,
        promoBanners,
        featuredRecipients,
        featuredOccasions,
        featuredCollections,
        allCollections: allCollectionsWithPreviews,
        budgetCollections,
        featuredCategories,
        featuredProducts,
        newArrivals,
        featuredSections,
        announcementBar: settings.announcementBar,
        welcomePopup: settings.welcomePopup,
        commerce: settings.commerce,
        globalConfig: settings.globalConfig,
      },
      'Homepage content fetched successfully'
    )
  );
});