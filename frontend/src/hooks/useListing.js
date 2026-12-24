import { api } from '../api/client.js'
import useResource from './useResource.js'

// Loads everything a listing page needs: the listing, its availability periods,
// its provider's public profile and its category. Used by the details page,
// the request form and the listing edit form (T15).
// A missing listing is a normal outcome, so it returns notFound instead of throwing.
// With no id it loads nothing and returns listing = null.
export default function useListing(id) {
  const { data, error, loading, reload } = useResource(
    async (signal) => {
      if (!id) return null // nothing to load (e.g. the "new listing" form has no id)
      let listing
      try {
        listing = (await api.get(`/listings/${id}`, undefined, signal)).data
      } catch (err) {
        if (err.status === 404) return { notFound: true }
        throw err
      }
      // Provider and category are nice-to-have: if they fail, the page still works.
      const [periods, provider, category] = await Promise.all([
        api.get(`/listings/${id}/availability`, undefined, signal).then((r) => r.data),
        api.get(`/users/${listing.providerId}`, undefined, signal).then((r) => r.data).catch(() => null),
        api.get(`/categories/${listing.categoryId}`, undefined, signal).then((r) => r.data).catch(() => null),
      ])
      return { listing, periods, provider, category }
    },
    [id],
  )

  return {
    listing: data?.listing ?? null,
    periods: data?.periods ?? [],
    provider: data?.provider ?? null,
    category: data?.category ?? null,
    notFound: Boolean(data?.notFound),
    error,
    loading,
    reload,
  }
}
