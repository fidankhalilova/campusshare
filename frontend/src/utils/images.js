// The API returns image paths like '/images/campus-share.svg'. They are served by the
// backend host (not under /api), so they need the backend origin in front.
// `?.` lets this file also load in Node unit tests, where import.meta.env does not exist.
const API_BASE = import.meta.env?.VITE_API_URL ?? 'http://localhost:3001/api'
const BACKEND_ORIGIN = new URL(API_BASE).origin

export function resolveImageUrl(path) {
  if (!path) return ''
  return path.startsWith('/') ? BACKEND_ORIGIN + path : path
}

// Same rule as the backend: '/images/...' or an http(s) URL.
export function isValidImageValue(value) {
  if (/^\/images\/[^?#]+$/.test(value)) return true
  try {
    return /^https?:$/.test(new URL(value).protocol)
  } catch {
    return false
  }
}
