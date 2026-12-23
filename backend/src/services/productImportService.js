import crypto from 'crypto';
import slugify from 'slugify';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import ApiError from '../utils/ApiError.js';
import { uploadImage } from '../services/cloudinaryService.js';
import { generateSku } from '../utils/generateSku.js';

const MAX_PRODUCTS_PER_BATCH = 100;
const MAX_IMAGES_PER_PRODUCT = 8;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const IMAGE_FETCH_TIMEOUT_MS = 20000;

const toStringList = (value) => {
  if (value === undefined || value === null || value === '') return [];
  if (Array.isArray(value)) {
    return value
      .flatMap((item) => (typeof item === 'string' ? item.split(/[|;]/) : [item]))
      .map((item) => String(item).trim())
      .filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(/[|;\n]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const parseNumber = (value, fallback = undefined) => {
  if (value === undefined || value === null || value === '') return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? number : NaN;
};

const parseBoolean = (value, fallback = undefined) => {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'boolean') return value;
  const normalized = String(value).trim().toLowerCase();
  if (['true', '1', 'yes', 'y'].includes(normalized)) return true;
  if (['false', '0', 'no', 'n'].includes(normalized)) return false;
  return fallback;
};

const normalizeImageInput = (value) => {
  const raw = Array.isArray(value) ? value : typeof value === 'string' ? value.split(/[|;\n\s]+/) : [];
  return raw
    .map((item) => {
      if (typeof item === 'string') return item.trim();
      if (item && typeof item === 'object' && typeof item.url === 'string') return item.url.trim();
      return '';
    })
    .filter(Boolean);
};

const isSafeRemoteUrl = (value) => {
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    return false;
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) return false;
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '::1' ||
    host.endsWith('.local') ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host)
  ) {
    return false;
  }
  return true;
};

/**
 * Download a remote image and re-host it on Cloudinary. If Cloudinary is not
 * configured or the upload fails, keep the original URL so the import still
 * completes (flagged in the response warnings).
 */
const importImage = async (url, index) => {
  if (!isSafeRemoteUrl(url)) {
    throw new Error(`Image ${index + 1} is not a valid public http(s) URL`);
  }

  if (url.includes('res.cloudinary.com')) {
    return {
      image: {
        url,
        publicId: `imported-${crypto.createHash('sha1').update(url).digest('hex').slice(0, 16)}`,
        isPrimary: index === 0,
        order: index,
      },
      warning: null,
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), IMAGE_FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'User-Agent': 'TheGiftShelf-ProductImporter/1.0' },
    });
    if (!response.ok) {
      throw new Error(`Image ${index + 1} could not be downloaded (HTTP ${response.status})`);
    }
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.startsWith('image/')) {
      throw new Error(`Image ${index + 1} did not return an image file`);
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length === 0) throw new Error(`Image ${index + 1} is empty`);
    if (buffer.length > MAX_IMAGE_BYTES) throw new Error(`Image ${index + 1} is larger than 10 MB`);

    try {
      const uploaded = await uploadImage(buffer, 'tgs/products');
      return {
        image: { ...uploaded, isPrimary: index === 0, order: index },
        warning: null,
      };
    } catch {
      const fallbackId = `external-${crypto.createHash('sha1').update(url).digest('hex').slice(0, 16)}`;
      return {
        image: { url, publicId: fallbackId, isPrimary: index === 0, order: index },
        warning: `Image ${index + 1} was kept at its original URL because Cloudinary upload failed`,
      };
    }
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error(`Image ${index + 1} timed out while downloading`);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
};

const buildCategoryLookup = async () => {
  const categories = await Category.find({ isActive: true }).select('name slug parentCategory').lean();
  const byId = new Map();
  const byName = new Map();
  const bySlug = new Map();
  for (const category of categories) {
    const id = String(category._id);
    byId.set(id, category);
    byName.set(category.name.trim().toLowerCase(), category);
    bySlug.set(String(category.slug || slugify(category.name, { lower: true, strict: true })).toLowerCase(), category);
  }
  return { byId, byName, bySlug };
};

const resolveCategory = (lookup, value) => {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'object' && value._id) {
    return lookup.byId.get(String(value._id)) || null;
  }
  const raw = String(value).trim();
  if (!raw) return null;
  if (lookup.byId.has(raw)) return lookup.byId.get(raw);
  const lower = raw.toLowerCase();
  return (
    lookup.byName.get(lower) ||
    lookup.bySlug.get(lower) ||
    lookup.bySlug.get(slugify(raw, { lower: true, strict: true }).toLowerCase()) ||
    null
  );
};

const normalizeProductInput = (raw, rowNumber) => {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Row is empty or not an object');
  }

  const name = String(raw.name ?? '').trim();
  const description = String(raw.description ?? '').trim();
  const price = parseNumber(raw.price);
  const discountPrice = parseNumber(raw.discountPrice, 0);
  const imageUrls = normalizeImageInput(raw.images ?? raw.imageUrls ?? raw.image);

  if (!name || name.length < 2) throw new Error('Product name is required (minimum 2 characters)');
  if (name.length > 150) throw new Error('Product name cannot exceed 150 characters');
  if (!description) throw new Error('Product description is required');
  if (!Number.isFinite(price) || price < 0) throw new Error('Price must be a valid number');
  if (!Number.isFinite(discountPrice) || discountPrice < 0) throw new Error('Discount price must be a valid number');
  if (discountPrice > 0 && discountPrice >= price) {
    throw new Error('Discount price must be lower than the regular price');
  }
  if (imageUrls.length === 0) throw new Error('At least one product image URL is required');
  if (imageUrls.length > MAX_IMAGES_PER_PRODUCT) {
    throw new Error(`A product can have at most ${MAX_IMAGES_PER_PRODUCT} images`);
  }

  const publishStatusRaw = raw.publishStatus ? String(raw.publishStatus).trim().toLowerCase() : 'published';
  if (!['draft', 'published'].includes(publishStatusRaw)) {
    throw new Error('publishStatus must be "draft" or "published"');
  }

  const shortDescription = String(raw.shortDescription ?? '').trim().slice(0, 250);

  const weightValue = parseNumber(raw.weight?.value ?? raw.weightValue);
  const weightUnit = raw.weight?.unit ?? raw.weightUnit;
  const weight =
    Number.isFinite(weightValue) && weightValue > 0
      ? { value: weightValue, unit: weightUnit === 'kg' ? 'kg' : 'g' }
      : undefined;

  const dimensionsRaw =
    raw.dimensions && typeof raw.dimensions === 'object'
      ? raw.dimensions
      : {
          length: parseNumber(raw.length ?? raw.dimensionsLength),
          width: parseNumber(raw.width ?? raw.dimensionsWidth),
          height: parseNumber(raw.height ?? raw.dimensionsHeight),
          unit: raw.dimensionUnit,
        };
  const dimensions = ['length', 'width', 'height'].some(
    (key) => Number.isFinite(Number(dimensionsRaw[key])) && Number(dimensionsRaw[key]) > 0
  )
    ? {
        length: Number(dimensionsRaw.length) > 0 ? Number(dimensionsRaw.length) : 0,
        width: Number(dimensionsRaw.width) > 0 ? Number(dimensionsRaw.width) : 0,
        height: Number(dimensionsRaw.height) > 0 ? Number(dimensionsRaw.height) : 0,
        unit: dimensionsRaw.unit === 'in' ? 'in' : 'cm',
      }
    : undefined;

  return {
    rowNumber,
    name,
    sku: raw.sku ? String(raw.sku).trim().toUpperCase() : '',
    description,
    shortDescription,
    price,
    discountPrice,
    brand: String(raw.brand ?? '').trim().slice(0, 100),
    material: String(raw.material ?? '').trim(),
    categoryRef: raw.category ?? raw.categoryName ?? raw.categorySlug,
    subCategoryRef: raw.subCategory ?? raw.subCategoryName ?? raw.subCategorySlug,
    tags: toStringList(raw.tags),
    occasion: toStringList(raw.occasion),
    recipient: toStringList(raw.recipient),
    imageUrls,
    publishStatus: publishStatusRaw,
    isActive: parseBoolean(raw.isActive, true),
    isFeatured: parseBoolean(raw.isFeatured, false),
    weight,
    dimensions,
  };
};

const ensureUniqueSku = async (preferredSku, name) => {
  let candidate = preferredSku || generateSku(name);
  let exists = await Product.exists({ sku: candidate });
  let attempt = 1;
  while (exists) {
    if (preferredSku) return null; // Caller explicitly supplied a duplicate SKU.
    candidate = `${generateSku(name)}-${attempt}`;
    attempt += 1;
    exists = await Product.exists({ sku: candidate });
  }
  return candidate;
};

/**
 * Import products from an admin-supplied array (typically parsed from a CSV
 * or JSON file the admin has the right to use). Each row is validated and
 * processed independently so one bad row never aborts the batch.
 */
export const importProductsFromRows = async ({
  rows,
  updateExisting = false,
  dryRun = false,
  userId = null,
}) => {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new ApiError(400, 'No products were provided for import');
  }
  if (rows.length > MAX_PRODUCTS_PER_BATCH) {
    throw new ApiError(400, `A single import can contain at most ${MAX_PRODUCTS_PER_BATCH} products`);
  }

  const lookup = await buildCategoryLookup();
  const results = [];
  const errors = [];
  const warnings = [];

  for (let index = 0; index < rows.length; index += 1) {
    const rowNumber = index + 1;
    let label = `Row ${rowNumber}`;
    try {
      const input = normalizeProductInput(rows[index], rowNumber);
      label = `Row ${rowNumber} (${input.name})`;

      const category = resolveCategory(lookup, input.categoryRef);
      if (!category) {
        throw new Error(
          `Category "${input.categoryRef ?? ''}" was not found. Create it first or use an existing category name/slug.`
        );
      }

      let subCategory = null;
      if (input.subCategoryRef) {
        subCategory = resolveCategory(lookup, input.subCategoryRef);
        if (!subCategory) {
          throw new Error(`Sub-category "${input.subCategoryRef}" was not found.`);
        }
      }

      input.imageUrls.forEach((url) => {
        if (!isSafeRemoteUrl(url)) {
          throw new Error(`"${url}" is not a valid public http(s) image URL`);
        }
      });

      const existingBySku = input.sku ? await Product.findOne({ sku: input.sku }) : null;
      if (existingBySku && !updateExisting) {
        throw new Error(`SKU "${input.sku}" already exists. Enable "Update existing SKUs" to overwrite it.`);
      }

      if (dryRun) {
        results.push({
          rowNumber,
          name: input.name,
          sku: input.sku || '(auto-generated)',
          status: existingBySku ? 'will-update' : 'will-create',
        });
        continue;
      }

      const imageResults = [];
      for (let imageIndex = 0; imageIndex < input.imageUrls.length; imageIndex += 1) {
        const { image, warning } = await importImage(input.imageUrls[imageIndex], imageIndex);
        imageResults.push(image);
        if (warning) warnings.push({ rowNumber, name: input.name, message: warning });
      }

      const commonFields = {
        name: input.name,
        description: input.description,
        shortDescription: input.shortDescription,
        brand: input.brand,
        material: input.material,
        category: category._id,
        subCategory: subCategory?._id || null,
        price: input.price,
        discountPrice: input.discountPrice,
        images: imageResults,
        tags: input.tags,
        occasion: input.occasion,
        recipient: input.recipient,
        publishStatus: input.publishStatus,
        isActive: input.isActive,
        isFeatured: input.isFeatured,
        ...(input.weight ? { weight: input.weight } : {}),
        ...(input.dimensions ? { dimensions: input.dimensions } : {}),
      };

      if (existingBySku) {
        existingBySku.set(commonFields);
        existingBySku.updatedBy = userId;
        await existingBySku.save();
        results.push({ rowNumber, name: input.name, sku: existingBySku.sku, status: 'updated', id: existingBySku._id });
        continue;
      }

      const sku = await ensureUniqueSku(input.sku, input.name);
      if (!sku) throw new Error(`SKU "${input.sku}" could not be assigned`);

      const product = await Product.create({
        ...commonFields,
        sku,
        createdBy: userId,
        updatedBy: userId,
      });
      results.push({ rowNumber, name: input.name, sku, status: 'created', id: product._id });
    } catch (error) {
      errors.push({ rowNumber, name: label, message: error.message || 'Import failed' });
    }
  }

  return {
    dryRun: Boolean(dryRun),
    total: rows.length,
    created: results.filter((item) => item.status === 'created').length,
    updated: results.filter((item) => item.status === 'updated').length,
    valid: results.length,
    failed: errors.length,
    results,
    errors,
    warnings,
  };
};
