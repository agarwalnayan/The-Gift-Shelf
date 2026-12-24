import mongoose from 'mongoose';
import Joi from 'joi';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import { uploadImage, uploadImages, deleteImage } from '../services/cloudinaryService.js';
import { generateSku, generateVariantSku } from '../utils/generateSku.js';
import ProductBulkService from '../services/productBulkService.js';
import { importProductsFromRows } from '../services/productImportService.js';
import {
  variantsArraySchema,
  customizationOptionsArraySchema,
  seoSchema,
  weightSchema,
  dimensionsSchema,
} from '../validations/productValidation.js';
import CatalogMaster from '../models/CatalogMaster.js';

const stringArraySchema = Joi.array().items(Joi.string().trim());

const isAdminUser = (req) => Boolean(req.user && ['admin', 'superadmin'].includes(req.user.role));

const isValidObjectId = (value) =>
  mongoose.Types.ObjectId.isValid(value) && String(new mongoose.Types.ObjectId(value)) === value;

const parseJsonField = (raw, schema, label) => {
  if (raw === undefined) return undefined;
  if (raw === '' || raw === null) return schema.type === 'array' ? [] : undefined;

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new ApiError(400, `${label} must be valid JSON`);
  }

  const { error, value } = schema.validate(parsed, { abortEarly: false });
  if (error) {
    throw new ApiError(400, `Invalid ${label}`, error.details.map((detail) => detail.message));
  }

  return value;
};

const assertUniqueCustomizationKeys = (options) => {
  const keys = options.map((option) => option.key);
  if (new Set(keys).size !== keys.length) {
    throw new ApiError(400, 'Customization option keys must be unique within a product');
  }
};

const resolveVariantSkus = (variants, baseSku) => {
  return variants.map((variant) => ({
    ...variant,
    sku: variant.sku || generateVariantSku(baseSku, variant.attributes),
  }));
};

const buildNestedFieldsFromBody = (body, baseSku) => {
  const nested = {};

  const tags = parseJsonField(body.tags, stringArraySchema, 'Tags');
  const occasion = parseJsonField(body.occasion, stringArraySchema, 'Occasion');
  const recipient = parseJsonField(body.recipient, stringArraySchema, 'Recipient');
  const collections = parseJsonField(
    body.collections,
    Joi.array().items(Joi.string().trim().hex().length(24)),
    'Collections'
  );
  const attributes = parseJsonField(
    body.attributes,
    Joi.array().items(Joi.object({ key: Joi.string().trim(), value: Joi.string().trim() })),
    'Attributes'
  );
  const weight = parseJsonField(body.weight, weightSchema, 'Weight');
  const dimensions = parseJsonField(body.dimensions, dimensionsSchema, 'Dimensions');
  const seo = parseJsonField(body.seo, seoSchema, 'SEO data');
  const variants = parseJsonField(body.variants, variantsArraySchema, 'Variants');
  const customizationOptions = parseJsonField(
    body.customizationOptions,
    customizationOptionsArraySchema,
    'Customization options'
  );
  const badges = parseJsonField(body.badges, Joi.array().items(Joi.string().trim()), 'Badges');
  const promotions = parseJsonField(body.promotions, Joi.array().items(Joi.string().trim()), 'Promotions');

  if (tags !== undefined) nested.tags = tags;
  if (occasion !== undefined) nested.occasion = occasion;
  if (recipient !== undefined) nested.recipient = recipient;
  if (collections !== undefined) nested.collections = collections;
  if (attributes !== undefined) nested.attributes = attributes;
  if (weight !== undefined) nested.weight = weight;
  if (dimensions !== undefined) nested.dimensions = dimensions;
  if (seo !== undefined) nested.seo = seo;
  if (variants !== undefined) nested.variants = resolveVariantSkus(variants, baseSku);
  if (customizationOptions !== undefined) {
    assertUniqueCustomizationKeys(customizationOptions);
    nested.customizationOptions = customizationOptions;
  }
  if (badges !== undefined) nested.badges = badges;
  if (promotions !== undefined) nested.promotions = promotions;

  return nested;
};

const sortOptions = {
  priceAsc: { price: 1 },
  priceDesc: { price: -1 },
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  rating: { ratingsAverage: -1 },
  nameAsc: { name: 1 },
  nameDesc: { name: -1 },
};

export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    brand,
    description,
    shortDescription,
    category,
    subCategory,
    price,
    discountPrice,
    costPrice,
    material,
    publishStatus,
    isActive,
    isFeatured,
  } = req.body;

  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, 'At least one product image is required');
  }

  const sku = generateSku(name);
  const nested = buildNestedFieldsFromBody(req.body, sku);

  const uploadedImages = await uploadImages(req.files, 'tgs/products');
  const images = uploadedImages.map((image, index) => ({
    ...image,
    order: index,
    isPrimary: index === 0,
  }));

  const product = await Product.create({
    name,
    brand,
    description,
    shortDescription,
    category,
    subCategory: subCategory || null,
    price,
    discountPrice,
    costPrice,
    material,
    publishStatus,
    isActive: isActive ?? true,
    isFeatured: isFeatured ?? false,
    images,
    sku,
    createdBy: req.user._id,
    updatedBy: req.user._id,
    ...nested,
  });

  res.status(201).json(new ApiResponse(201, { product }, 'Product created successfully'));
});

export const importProducts = asyncHandler(async (req, res) => {
  const { products, updateExisting = false, dryRun = false } = req.body || {};

  if (!Array.isArray(products)) {
    throw new ApiError(400, 'Request body must include a "products" array');
  }

  const summary = await importProductsFromRows({
    rows: products,
    updateExisting: Boolean(updateExisting),
    dryRun: Boolean(dryRun),
    userId: req.user?._id || null,
  });

  const message = summary.dryRun
    ? `Validated ${summary.valid} of ${summary.total} products`
    : `Imported ${summary.created} new and updated ${summary.updated} products`;

  res.status(200).json(new ApiResponse(200, summary, message));
});

export const getAllProducts = asyncHandler(async (req, res) => {
  const privileged = isAdminUser(req);
  const {
    category,
    subCategory,
    brand,
    occasion,
    recipient,
    collection,
    tags,
    search,
    minPrice,
    maxPrice,
    personalization,
    sort,
    page = 1,
    limit = 12,
    featured,
    isActive,
    isFeatured,
    publishStatus,
    includeDeleted,
    ids,
  } = req.query;

  const filter = {};

  if (privileged) {
    filter.isDeleted = includeDeleted === 'true' ? { $in: [true, false] } : { $ne: true };
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (isFeatured !== undefined) filter.isFeatured = isFeatured === 'true';
    if (publishStatus) filter.publishStatus = publishStatus;
  } else {
    filter.isDeleted = { $ne: true };
    filter.isActive = true;
    filter.publishStatus = 'published';
    filter.$and = [{ occasion: { $nin: ['Raksha Bandhan'] } }];
  }

  if (category) filter.category = category;
  if (subCategory) filter.subCategory = subCategory;
  if (brand) filter.brand = brand;

  if (recipient) {
    const recipientMaster = await CatalogMaster.findOne({
      type: 'recipient',
      slug: recipient.toLowerCase(),
      isActive: true,
    });

    const recipientLabel = recipientMaster ? recipientMaster.name : recipient;
    filter.recipient = { $regex: `^${recipientLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' };
  }

  if (collection) {
    const collectionMaster = await CatalogMaster.findOne({
      type: 'collection',
      slug: collection.toLowerCase(),
      isActive: true,
    });
    filter.collections = collectionMaster ? collectionMaster._id : { $in: [] };
  }

  if (occasion) {
    const occasionMaster = await CatalogMaster.findOne({
      type: 'occasion',
      slug: occasion.toLowerCase(),
      isActive: true,
    });

    const occasionLabel = occasionMaster ? occasionMaster.name : occasion;
    filter.occasion = { $regex: `^${occasionLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' };
  }

  if (tags) filter.tags = tags;

  if (personalization === 'true') {
    filter.customizationOptions = { $elemMatch: { isEnabled: true } };
  }

  if (featured === 'true' || featured === true) filter.isFeatured = true;
  if (search) filter.$text = { $search: search };
  if (minPrice !== undefined && minPrice !== '' || maxPrice !== undefined && maxPrice !== '') {
    const effectivePriceExpr = {
      $cond: [{ $gt: ['$discountPrice', 0] }, '$discountPrice', '$price'],
    };
    const priceConditions = [];
    if (minPrice !== undefined && minPrice !== '' && Number.isFinite(Number(minPrice))) {
      priceConditions.push({ $gte: [effectivePriceExpr, Number(minPrice)] });
    }
    if (maxPrice !== undefined && maxPrice !== '' && Number.isFinite(Number(maxPrice))) {
      priceConditions.push({ $lte: [effectivePriceExpr, Number(maxPrice)] });
    }
    if (priceConditions.length > 0) {
      filter.$expr = priceConditions.length === 1 ? priceConditions[0] : { $and: priceConditions };
    }
  }
  if (ids) {
    const idArray = ids.split(',').filter(id => isValidObjectId(id));
    if (idArray.length > 0) {
      filter._id = { $in: idArray };
    }
  }

  const requestedPage = Number(page);
  const pageNum =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? Math.min(requestedPage, 10000)
      : 1;
  const requestedLimit = Number(limit);
  const limitNum =
    Number.isSafeInteger(requestedLimit) && requestedLimit > 0
      ? Math.min(requestedLimit, 100)
      : 12;
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .select(privileged ? '+costPrice' : '-costPrice')
      .populate('category', 'name slug')
      .populate('subCategory', 'name slug')
      .populate('collections', 'name slug')
      .populate('badges')
      .populate({
        path: 'promotions',
        match: { status: 'active' },
      })
      .sort(sortOptions[sort] || { createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        products,
        total,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum),
      },
      'Products fetched successfully'
    )
  );
});

export const getProductByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const privileged = isAdminUser(req);

  const filter = isValidObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
  if (!privileged) {
    filter.isActive = true;
    filter.isDeleted = { $ne: true };
    filter.publishStatus = 'published';
    filter.occasion = { $nin: ['Raksha Bandhan'] };
  }

  const product = await Product.findOne(filter)
    .select(privileged ? '+costPrice' : '-costPrice')
    .populate('category', 'name slug')
    .populate('subCategory', 'name slug')
    .populate('collections', 'name slug')
    .populate('badges')
    .populate({
      path: 'promotions',
      match: { status: 'active' },
    })
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email');

  if (!product) throw new ApiError(404, 'Product not found');

  res.status(200).json(new ApiResponse(200, { product }, 'Product fetched successfully'));
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
  if (!product) throw new ApiError(404, 'Product not found');

  const fields = [
    'name',
    'brand',
    'description',
    'shortDescription',
    'category',
    'price',
    'discountPrice',
    'costPrice',
    'material',
    'publishStatus',
    'isActive',
    'isFeatured',
  ];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      // An empty string category cannot be cast to an ObjectId by Mongoose;
      // normalise it to null so the existing category reference is preserved.
      if (field === 'category' && req.body[field] === '') {
        product.category = null;
      } else {
        product[field] = req.body[field];
      }
    }
  });

  if (req.body.subCategory !== undefined) {
    product.subCategory = req.body.subCategory || null;
  }

  const nested = buildNestedFieldsFromBody(req.body, product.sku);
  Object.assign(product, nested);

  if (req.files && req.files.length > 0) {
    const uploadedImages = await uploadImages(req.files, 'tgs/products');
    const startOrder = product.images.length;
    const hasPrimary = product.images.some((image) => image.isPrimary);

    uploadedImages.forEach((image, index) => {
      product.images.push({
        ...image,
        order: startOrder + index,
        isPrimary: !hasPrimary && index === 0,
      });
    });
  }

  product.updatedBy = req.user._id;

  await product.save();

  res.status(200).json(new ApiResponse(200, { product }, 'Product updated successfully'));
});

/**
 * Manages the product's image gallery in one call: reorders existing images,
 * updates which one is primary, removes any existing image omitted from the
 * `images` payload, and appends newly uploaded files (if any).
 */
export const updateProductImages = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
  if (!product) throw new ApiError(404, 'Product not found');

  if (req.body.imagesMeta) {
    let keepList;
    try {
      keepList = JSON.parse(req.body.imagesMeta);
    } catch (error) {
      throw new ApiError(400, 'imagesMeta must be valid JSON');
    }

    const keepMap = new Map(keepList.map((item) => [item.publicId, item]));

    const toRemove = product.images.filter((image) => !keepMap.has(image.publicId));
    await Promise.all(toRemove.map((image) => deleteImage(image.publicId)));

    const retained = product.images
      .filter((image) => keepMap.has(image.publicId))
      .map((image) => ({
        ...image.toObject(),
        order: keepMap.get(image.publicId).order ?? image.order,
        isPrimary: Boolean(keepMap.get(image.publicId).isPrimary),
      }));

    retained.sort((a, b) => a.order - b.order);

    product.images = retained;
  }

  if (req.files && req.files.length > 0) {
    const uploadedImages = await uploadImages(req.files, 'tgs/products');
    const startOrder = product.images.length;
    const hasPrimary = product.images.some((image) => image.isPrimary);

    uploadedImages.forEach((image, index) => {
      product.images.push({
        ...image,
        order: startOrder + index,
        isPrimary: !hasPrimary && index === 0,
      });
    });
  }

  if (product.images.length === 0) {
    throw new ApiError(400, 'At least one product image is required');
  }

  if (!product.images.some((image) => image.isPrimary)) {
    product.images[0].isPrimary = true;
  }

  product.updatedBy = req.user._id;
  await product.save();

  res.status(200).json(new ApiResponse(200, { product }, 'Product images updated successfully'));
});

export const updateProductStatus = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
  if (!product) throw new ApiError(404, 'Product not found');

  product.isActive = req.body.isActive;
  product.updatedBy = req.user._id;
  await product.save();

  res.status(200).json(new ApiResponse(200, { product }, 'Product status updated successfully'));
});

export const updateProductPublishStatus = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
  if (!product) throw new ApiError(404, 'Product not found');

  product.publishStatus = req.body.publishStatus;
  product.updatedBy = req.user._id;
  await product.save();

  res.status(200).json(new ApiResponse(200, { product }, 'Product publish status updated successfully'));
});

export const updateProductFeature = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
  if (!product) throw new ApiError(404, 'Product not found');

  product.isFeatured = req.body.isFeatured;
  product.updatedBy = req.user._id;
  await product.save();

  res.status(200).json(new ApiResponse(200, { product }, 'Product feature setting updated successfully'));
});

export const bulkProductAction = asyncHandler(async (req, res) => {
  const { ids, action } = req.body;

  const actionMap = {
    activate: { isActive: true },
    deactivate: { isActive: false },
    publish: { publishStatus: 'published' },
    draft: { publishStatus: 'draft' },
    feature: { isFeatured: true },
    unfeature: { isFeatured: false },
  };

  if (action === 'delete') {
    await Product.updateMany(
      { _id: { $in: ids } },
      { $set: { isDeleted: true, isActive: false, deletedAt: new Date(), updatedBy: req.user._id } }
    );
    return res.status(200).json(new ApiResponse(200, null, `${ids.length} product(s) moved to trash`));
  }

  const update = actionMap[action];
  if (!update) throw new ApiError(400, 'Unsupported bulk action');

  const result = await Product.updateMany(
    { _id: { $in: ids }, isDeleted: { $ne: true } },
    { $set: { ...update, updatedBy: req.user._id } }
  );

  res
    .status(200)
    .json(new ApiResponse(200, { matched: result.matchedCount, modified: result.modifiedCount }, 'Bulk action applied successfully'));
});

export const softDeleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
  if (!product) throw new ApiError(404, 'Product not found');

  product.isDeleted = true;
  product.isActive = false;
  product.deletedAt = new Date();
  product.updatedBy = req.user._id;
  await product.save();

  res.status(200).json(new ApiResponse(200, null, 'Product moved to trash successfully'));
});

export const restoreProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isDeleted: true });
  if (!product) throw new ApiError(404, 'Deleted product not found');

  product.isDeleted = false;
  product.deletedAt = null;
  product.updatedBy = req.user._id;
  await product.save();

  res.status(200).json(new ApiResponse(200, { product }, 'Product restored successfully'));
});

export const permanentlyDeleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  const imagesToRemove = [
    ...product.images,
    ...product.variants.flatMap((variant) => variant.images || []),
  ];
  await Promise.all(imagesToRemove.map((image) => deleteImage(image.publicId)));
  await product.deleteOne();

  res.status(200).json(new ApiResponse(200, null, 'Product permanently deleted'));
});

/**
 * Lets a logged-in customer upload an image for an `image_upload` /
 * `multi_image_upload` customization option ahead of adding the product to
 * their cart. Returns a Cloudinary URL to include in the cart payload.
 */
export const uploadCustomizationImage = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isDeleted: { $ne: true }, isActive: true });
  if (!product) throw new ApiError(404, 'Product not found');

  if (!req.file) throw new ApiError(400, 'An image file is required');

  const image = await uploadImage(req.file.buffer, 'tgs/customizations');

  res.status(201).json(new ApiResponse(201, { url: image.url, publicId: image.publicId }, 'Image uploaded successfully'));
});

/**
 * Bulk update products
 * @route POST /api/v1/products/bulk-update
 * @access Private (Admin)
 */
export const bulkUpdateProducts = asyncHandler(async (req, res) => {
  const { productIds, operation, field, values } = req.body;

  if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
    throw new ApiError(400, 'Product IDs are required');
  }

  if (!operation || !['add', 'remove'].includes(operation)) {
    throw new ApiError(400, 'Operation must be "add" or "remove"');
  }

  if (!field || !['tags', 'recipient', 'occasion'].includes(field)) {
    throw new ApiError(400, 'Field must be "tags", "recipient", or "occasion"');
  }

  if (!values || !Array.isArray(values) || values.length === 0) {
    throw new ApiError(400, 'Values are required');
  }

  const result = await ProductBulkService.bulkUpdate({
    productIds,
    operation,
    field,
    values,
  });

  res.status(200).json(
    new ApiResponse(
      200,
      { modifiedCount: result.modifiedCount, matchedCount: result.matchedCount },
      `${result.modifiedCount} products updated successfully`
    )
  );
});
