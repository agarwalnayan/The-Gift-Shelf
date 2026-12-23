import { useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  HiOutlineArrowDownTray,
  HiOutlineArrowUpTray,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineXMark,
} from 'react-icons/hi2';
import Button from '../common/Button.jsx';
import { importProductsApi } from '../../api/productApi.js';

const TEMPLATE_HEADERS = [
  'name',
  'sku',
  'description',
  'shortDescription',
  'price',
  'discountPrice',
  'category',
  'subCategory',
  'brand',
  'material',
  'tags',
  'occasion',
  'recipient',
  'images',
  'publishStatus',
  'isActive',
  'isFeatured',
  'weightValue',
  'weightUnit',
];

const TEMPLATE_SAMPLE_ROW = [
  'Personalised Walnut Photo Frame',
  '',
  'A hand-finished walnut frame engraved with a name and date, made to sit on a shelf or desk.',
  'Engraved walnut frame for everyday gifting',
  '1499',
  '1199',
  'Home Decor',
  '',
  'The Gift Shelf',
  'Walnut wood',
  'personalised|anniversary',
  'Anniversary',
  'Partner',
  'https://example.com/frame-1.jpg|https://example.com/frame-2.jpg',
  'published',
  'true',
  'false',
  '450',
  'g',
];

const FIELD_ALIASES = {
  name: 'name',
  productname: 'name',
  title: 'name',
  sku: 'sku',
  description: 'description',
  bodyhtml: 'description',
  body: 'description',
  shortdescription: 'shortDescription',
  price: 'price',
  mrp: 'price',
  regularprice: 'price',
  compareprice: 'price',
  discountprice: 'discountPrice',
  saleprice: 'discountPrice',
  sellingprice: 'discountPrice',
  category: 'category',
  categoryname: 'category',
  categoryslug: 'category',
  type: 'category',
  producttype: 'category',
  subcategory: 'subCategory',
  subcategoryname: 'subCategory',
  brand: 'brand',
  vendor: 'brand',
  material: 'material',
  tags: 'tags',
  tag: 'tags',
  occasion: 'occasion',
  occasions: 'occasion',
  recipient: 'recipient',
  recipients: 'recipient',
  images: 'images',
  image: 'images',
  imageurls: 'images',
  imageurl: 'images',
  imageurl1: 'images',
  imageurlslist: 'images',
  publishstatus: 'publishStatus',
  status: 'publishStatus',
  isactive: 'isActive',
  active: 'isActive',
  isfeatured: 'isFeatured',
  featured: 'isFeatured',
  weightvalue: 'weightValue',
  weight: 'weightValue',
  weightunit: 'weightUnit',
  length: 'length',
  width: 'width',
  height: 'height',
  dimensionunit: 'dimensionUnit',
};

const canonicalKey = (header) => {
  const key = String(header || '').trim().toLowerCase().replace(/[\s_-]+/g, '');
  return FIELD_ALIASES[key] || null;
};

/** Minimal RFC-4180 CSV parser (handles quoted fields, commas and newlines inside quotes). */
const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (char !== '\r') {
      field += char;
    }
  }

  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((currentRow) => currentRow.some((cell) => String(cell).trim() !== ''));
};

const parseCsvProducts = (text) => {
  const rows = parseCsv(text);
  if (rows.length < 2) return [];
  const headers = rows[0].map(canonicalKey);
  return rows.slice(1).map((cells) => {
    const product = {};
    headers.forEach((key, index) => {
      if (!key) return;
      const value = cells[index];
      if (value === undefined) return;
      product[key] = String(value).trim();
    });
    return product;
  });
};

const parseJsonProducts = (text) => {
  const parsed = JSON.parse(text);
  const list = Array.isArray(parsed) ? parsed : parsed?.products;
  if (!Array.isArray(list)) {
    throw new Error('JSON must be an array of products or an object with a "products" array');
  }
  return list;
};

const escapeCsvCell = (value) => {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const downloadTemplate = () => {
  const csv = [TEMPLATE_HEADERS, TEMPLATE_SAMPLE_ROW].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'tgs-product-import-template.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const ImportProductsModal = ({ isOpen, onClose, onImported }) => {
  const fileInputRef = useRef(null);
  const [products, setProducts] = useState([]);
  const [fileName, setFileName] = useState('');
  const [parseError, setParseError] = useState('');
  const [updateExisting, setUpdateExisting] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [summary, setSummary] = useState(null);

  const previewRows = useMemo(() => products.slice(0, 5), [products]);
  const isBusy = isValidating || isImporting;

  const resetState = () => {
    setProducts([]);
    setFileName('');
    setParseError('');
    setSummary(null);
    setUpdateExisting(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    if (isBusy) return;
    resetState();
    onClose();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setSummary(null);
    setParseError('');
    setProducts([]);
    setFileName(file.name);

    try {
      const text = await file.text();
      const isJson = file.name.toLowerCase().endsWith('.json') || text.trim().startsWith('[') || text.trim().startsWith('{');
      const parsed = isJson ? parseJsonProducts(text) : parseCsvProducts(text);
      if (!parsed.length) {
        throw new Error('No product rows were found in this file');
      }
      if (parsed.length > 100) {
        throw new Error('A single import can contain at most 100 products. Split the file and import in batches.');
      }
      setProducts(parsed);
    } catch (error) {
      setParseError(error.message || 'Could not read this file');
    }
  };

  const runRequest = async (dryRun) => {
    if (!products.length || isBusy) return;
    if (dryRun) setIsValidating(true);
    else setIsImporting(true);
    setSummary(null);

    try {
      const { data } = await importProductsApi({ products, updateExisting, dryRun });
      const result = data.data;
      setSummary(result);

      if (dryRun) {
        toast.success(`Validated ${result.valid} of ${result.total} products`);
      } else {
        toast.success(`Imported ${result.created} new and updated ${result.updated} products`);
        if (result.failed === 0) {
          resetState();
          onClose();
        }
        onImported?.();
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Import request failed';
      toast.error(message);
      setSummary({ errors: [{ rowNumber: '—', name: 'Request', message }], warnings: [], results: [] });
    } finally {
      setIsValidating(false);
      setIsImporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={handleClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Import products"
        className="card relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-ink">Import Products</h2>
            <p className="mt-1 text-sm text-ink/60">
              Upload a CSV or JSON file with product details and image URLs. Only import catalogue data
              and images you own or have permission to use.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isBusy}
            className="rounded-lg p-1.5 text-ink/50 hover:bg-ink/5 hover:text-ink disabled:opacity-50"
            aria-label="Close import dialog"
          >
            <HiOutlineXMark size={20} />
          </button>
        </div>

        <div className="rounded-xl border border-dashed border-ink/20 bg-ink/[0.02] p-5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.json,text/csv,application/json"
            onChange={handleFileChange}
            className="block w-full text-sm text-ink/70 file:mr-3 file:rounded-lg file:border-0 file:bg-primary-600 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-primary-700"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-ink/55">
            <button
              type="button"
              onClick={downloadTemplate}
              className="inline-flex items-center gap-1.5 font-medium text-primary-700 hover:underline"
            >
              <HiOutlineArrowDownTray size={15} />
              Download CSV template
            </button>
            <span>
              Required columns after mapping: name, description, price, category, images. Separate multiple
              tags or image URLs with <code className="rounded bg-ink/5 px-1">|</code>.
            </span>
          </div>
        </div>

        {parseError && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <HiOutlineExclamationTriangle size={18} className="mt-0.5 shrink-0" />
            <span>{parseError}</span>
          </div>
        )}

        {products.length > 0 && (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium text-ink">
                {fileName} — {products.length} product{products.length === 1 ? '' : 's'} found
              </span>
              <label className="inline-flex items-center gap-2 text-xs text-ink/70">
                <input
                  type="checkbox"
                  checked={updateExisting}
                  onChange={(event) => setUpdateExisting(event.target.checked)}
                />
                Update existing products with the same SKU
              </label>
            </div>

            <div className="overflow-x-auto rounded-xl border border-ink/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-ink/[0.03] text-ink/55">
                  <tr>
                    <th className="px-3 py-2 font-medium">#</th>
                    <th className="px-3 py-2 font-medium">Name</th>
                    <th className="px-3 py-2 font-medium">Category</th>
                    <th className="px-3 py-2 font-medium">Price</th>
                    <th className="px-3 py-2 font-medium">Images</th>
                  </tr>
                </thead>
                <tbody>
                  {previewRows.map((row, index) => (
                    <tr key={index} className="border-t border-ink/5 text-ink/75">
                      <td className="px-3 py-2">{index + 1}</td>
                      <td className="max-w-[200px] truncate px-3 py-2 font-medium text-ink">{row.name || '—'}</td>
                      <td className="px-3 py-2">{row.category || '—'}</td>
                      <td className="px-3 py-2">{row.discountPrice ? `${row.discountPrice} (was ${row.price})` : row.price || '—'}</td>
                      <td className="px-3 py-2">
                        {String(row.images || '').split(/[|;\n]/).filter(Boolean).length}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {products.length > previewRows.length && (
                <p className="border-t border-ink/5 px-3 py-2 text-xs text-ink/45">
                  Showing first {previewRows.length} of {products.length} rows
                </p>
              )}
            </div>
          </div>
        )}

        {summary && (
          <div className="mt-4 space-y-3">
            {summary.results?.length > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                <HiOutlineCheckCircle size={18} className="shrink-0" />
                <span>
                  {summary.dryRun
                    ? `${summary.results.length} row(s) passed validation (${summary.results.filter((r) => r.status === 'will-update').length} will update existing SKUs).`
                    : `${summary.created} created, ${summary.updated} updated.`}
                </span>
              </div>
            )}

            {summary.warnings?.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <p className="mb-1 font-semibold">Warnings</p>
                <ul className="max-h-28 list-disc space-y-1 overflow-y-auto pl-4">
                  {summary.warnings.map((warning, index) => (
                    <li key={index}>
                      Row {warning.rowNumber}: {warning.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {summary.errors?.length > 0 && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <p className="mb-1 font-semibold">
                  {summary.errors.length} row{summary.errors.length === 1 ? '' : 's'} could not be imported
                </p>
                <ul className="max-h-40 list-disc space-y-1 overflow-y-auto pl-4">
                  {summary.errors.map((error, index) => (
                    <li key={index}>
                      {error.name}: {error.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button type="button" variant="secondary" onClick={handleClose} disabled={isBusy}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => runRequest(true)}
            disabled={!products.length || isBusy}
          >
            {isValidating ? 'Validating…' : 'Validate only'}
          </Button>
          <Button
            type="button"
            onClick={() => runRequest(false)}
            disabled={!products.length || isBusy}
          >
            <HiOutlineArrowUpTray size={16} className="mr-1.5" />
            {isImporting ? 'Importing…' : `Import ${products.length || ''} product${products.length === 1 ? '' : 's'}`}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ImportProductsModal;
