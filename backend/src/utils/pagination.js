/**
 * Parse and clamp pagination query params so clients cannot request
 * unbounded result sets (e.g. limit=1000000) or negative skips.
 */
export const getPagination = (query = {}, { defaultLimit = 20, maxLimit = 100, maxPage = 10000 } = {}) => {
  const parsedPage = Number.parseInt(query.page, 10);
  const parsedLimit = Number.parseInt(query.limit, 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0
    ? Math.min(parsedPage, maxPage)
    : 1;
  const limit = Number.isFinite(parsedLimit) && parsedLimit > 0
    ? Math.min(parsedLimit, maxLimit)
    : defaultLimit;
  return { page, limit, skip: (page - 1) * limit };
};

export const escapeRegex = (value = '') => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
