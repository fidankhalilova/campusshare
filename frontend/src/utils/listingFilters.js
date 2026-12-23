// Filter helpers shared by FilterBar and the Discovery page.
//
// UI filter object (all values are strings, exactly as the user typed them, prices in AZN):
//   { search, categoryId, minPrice, maxPrice, available, condition, maxRentalDays, startDate, endDate }
// `available` is the boolean true or missing. Empty fields are removed ("clean").
// filtersToApiParams() turns it into valid GET /listings query params (prices -> qəpik).

export const FILTER_KEYS = [
  "search", "categoryId", "minPrice", "maxPrice", "available",
  "condition", "startDate", "endDate", "maxRentalDays",
];

export const DEFAULT_SORT = "createdAt:desc";

export const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "price:asc", label: "Price: low to high" },
  { value: "price:desc", label: "Price: high to low" },
  { value: "title:asc", label: "Title: A to Z" },
  { value: "updatedAt:desc", label: "Recently updated" },
];


import { aznToQepik } from './money.js'

export const CONDITIONS = ['new', 'excellent', 'good', 'fair', 'poor'] // same list as backend/src/validation.js

const KEYS = ['search', 'categoryId', 'minPrice', 'maxPrice', 'available', 'condition', 'maxRentalDays', 'startDate', 'endDate']
const PRICE = /^\d+(\.\d{1,2})?$/ // AZN with up to 2 decimals
const WHOLE = /^[1-9]\d*$/

// Keep only known keys that hold a real value. Strings are trimmed.
export function cleanFilters(raw = {}) {
  const out = {}
  for (const key of KEYS) {
    let value = raw[key]
    if (typeof value === 'string') value = value.trim()
    if (value === undefined || value === null || value === '' || value === false) continue
    out[key] = value
  }
  return out
}

// Returns { fieldName: 'message' } for the fields that are invalid. Empty object = valid.
export function validateFilters(filters) {
  const f = cleanFilters(filters)
  const errors = {}
  if (f.minPrice !== undefined && !PRICE.test(f.minPrice)) errors.minPrice = 'Enter an amount like 5 or 5.50'
  if (f.maxPrice !== undefined && !PRICE.test(f.maxPrice)) errors.maxPrice = 'Enter an amount like 5 or 5.50'
  if (!errors.minPrice && !errors.maxPrice && f.minPrice !== undefined && f.maxPrice !== undefined &&
      Number(f.minPrice) > Number(f.maxPrice)) {
    errors.maxPrice = 'Max price must not be below min price'
  }
  if (f.maxRentalDays !== undefined && !WHOLE.test(f.maxRentalDays)) errors.maxRentalDays = 'Enter a whole number of days'
  if (f.startDate && !f.endDate) errors.endDate = 'Choose an end date too'
  else if (f.endDate && !f.startDate) errors.startDate = 'Choose a start date too'
  else if (f.startDate && f.endDate && f.startDate > f.endDate) errors.endDate = 'End date must not be before start date'
  return errors
}

// Query params for GET /listings. Invalid or incomplete filters are left out,
// so the backend never answers 400 "Invalid filter range".
export function filtersToApiParams(filters) {
  const f = cleanFilters(filters)
  const errors = validateFilters(f)
  const params = {}
  if (f.search) params.search = f.search
  if (f.categoryId) params.categoryId = f.categoryId
  if (f.condition) params.condition = f.condition
  if (f.available) params.available = 'true'
  if (f.minPrice !== undefined && !errors.minPrice) params.minPrice = aznToQepik(f.minPrice)
  if (f.maxPrice !== undefined && !errors.maxPrice) params.maxPrice = aznToQepik(f.maxPrice)
  if (f.maxRentalDays !== undefined && !errors.maxRentalDays) params.maxRentalDays = f.maxRentalDays
  if (f.startDate && f.endDate && !errors.startDate && !errors.endDate) {
    params.startDate = f.startDate
    params.endDate = f.endDate
  }
  return params
}

/**
 * filters: object of strings ("" = not set); sort: "field:order".
 * Returns the API params plus validation errors.
 */
export function buildListingQuery(filters, sort = DEFAULT_SORT) {
  const errors = {};
  const { startDate, endDate, minPrice, maxPrice } = filters;

  if (Boolean(startDate) !== Boolean(endDate)) {
    errors.dates = "Choose both a start and an end date.";
  } else if (startDate && startDate > endDate) {
    errors.dates = "The end date must be on or after the start date.";
  }
  if (minPrice !== "" && maxPrice !== "" && Number(minPrice) > Number(maxPrice)) {
    errors.price = "Minimum price cannot be higher than maximum price.";
  }

  const params = {};
  FILTER_KEYS.forEach((key) => {
    if (filters[key] !== "" && filters[key] != null) params[key] = filters[key];
  });
  if (errors.dates) { delete params.startDate; delete params.endDate; }
  if (errors.price) { delete params.minPrice; delete params.maxPrice; }

  const [field, order] = sort.split(":");
  params.sort = field;
  params.order = order;
  return { params, errors };
}