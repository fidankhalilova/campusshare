import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import useListing from '../hooks/useListing.js'
import useCurrentUser from '../hooks/useCurrentUser.js'
import Spinner from '../components/common/Spinner.jsx'
import ErrorMessage from '../components/common/ErrorMessage.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import AvailabilityList from '../components/listings/AvailabilityList.jsx'
import FavouriteButton from '../components/listings/FavouriteButton.jsx'
import { formatAzn } from '../utils/money.js'
import { resolveImageUrl } from '../utils/images.js'
import AvailabilityGrid from '../components/listings/AvailabilityGrid'
import ListingReviews from '../components/reviews/ListingReviews'
import StartConversation from '../components/messages/StartConversation'
import BundleButton from '../components/bundle/BundleButton'

// Route: /listings/:id (M03.01, M03.02, M03.04, M03.05, CS09).
// Works from a direct URL or refresh because it loads everything from the id in the URL.

function Notice({ tone, children }) {
  const tones = {
    warning: 'border-amber-200 bg-amber-50 text-amber-900',
    info: 'border-blue-200 bg-blue-50 text-blue-900',
  }
  return (
    <div role="status" className={`rounded-md border p-3 text-sm ${tones[tone]}`}>
      {children}
    </div>
  )
}

function Fact({ label, children }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-slate-900">{children}</dd>
    </div>
  )
}

export default function ListingDetails() {
  const { id } = useParams()
  const { currentUser } = useCurrentUser()
  const { listing, periods, provider, category, notFound, error, loading, reload } = useListing(id)
  const [selectedImage, setSelectedImage] = useState(0)

  if (loading && !listing && !notFound) return <Spinner label="Loading listing…" />
  if (error) return <ErrorMessage message={error.message} onRetry={reload} />
  if (notFound || !listing) {
    return (
      <div className="mx-auto max-w-xl p-4">
        <EmptyState
          title="Listing not found"
          message="This link may be wrong or the listing may no longer exist."
          action={<Link to="/" className="text-blue-700 underline">Back to all listings</Link>}
        />
      </div>
    )
  }

  // Everything below is derived from listing + currentUser; nothing is copied into state.
  const isOwner = currentUser?.id === listing.providerId
  const isConsumer = Boolean(currentUser?.roles?.includes('consumer'))
  const isActive = listing.status === 'active'
  const canRequest = isActive && listing.requestable && !isOwner && isConsumer

  const images = listing.images
  const mainImage = images[Math.min(selectedImage, images.length - 1)] // guard: list can shrink after a reload
  const a = listing.attributes

  return (
    <article className="mx-auto max-w-5xl p-4">
      <Link to="/" className="text-sm text-blue-700 underline">← All listings</Link>
      <div className="mt-2 flex items-center gap-3">
        <h1 className="text-2xl font-bold">{listing.title}</h1>
        <FavouriteButton listingId={listing.id} />
      </div>

      <div className="mt-3 grid gap-2">
        {listing.status === 'archived' && (
          <Notice tone="warning">This listing was archived. It is kept for history and cannot be requested.</Notice>
        )}
        {listing.status === 'inactive' && (
          <Notice tone="warning">This listing is currently inactive and cannot receive new requests.</Notice>
        )}
        {isActive && !listing.requestable && (
          <Notice tone="info">No dates can be requested right now: all periods are booked, inactive or finished.</Notice>
        )}
        {listing.overdue && (
          <Notice tone="info">Some units have not been returned yet and stay occupied until they are.</Notice>
        )}
      </div>

      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <section aria-label="Images">
          {mainImage ? (
            <img
              src={resolveImageUrl(mainImage)}
              alt={listing.title}
              className="aspect-4/3 w-full rounded-lg border border-slate-200 bg-slate-100 object-cover"
            />
          ) : (
            <div className="flex aspect-4/3 w-full items-center justify-center rounded-lg border border-dashed text-sm text-slate-500">
              No image
            </div>
          )}
          {images.length > 1 && (
            <ul className="mt-2 flex flex-wrap gap-2">
              {images.map((src, index) => (
                <li key={src}>
                  <button
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    aria-label={`Show image ${index + 1}`}
                    aria-current={index === selectedImage}
                    className={`overflow-hidden rounded border-2 ${index === selectedImage ? 'border-blue-600' : 'border-transparent'}`}
                  >
                    <img src={resolveImageUrl(src)} alt="" className="h-14 w-14 object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-label="Details" className="grid content-start gap-4">
          <p className="text-3xl font-bold">
            {listing.price === 0 ? 'Free' : formatAzn(listing.price)}
            {listing.price > 0 && <span className="text-base font-normal text-slate-600"> / day</span>}
          </p>

          <dl className="grid grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-white p-4">
            <Fact label="Condition"><span className="capitalize">{a.condition}</span></Fact>
            <Fact label="Max rental length">{a.maxRentalDays} days</Fact>
            <Fact label="Units owned">{listing.quantity}</Fact>
            <Fact label="Category">{category?.name ?? '—'}</Fact>
            <div className="col-span-2">
              <Fact label="Collection location">{a.collectionLocation}</Fact>
            </div>
            {a.restrictions && (
              <div className="col-span-2">
                <Fact label="Restrictions">{a.restrictions}</Fact>
              </div>
            )}
            <div className="col-span-2">
              <Fact label="Provider">
                {provider ? (
                  <Link to={`/users/${provider.id}`} className="text-blue-700 underline">{provider.name}</Link>
                ) : (
                  'Unknown'
                )}
              </Fact>
            </div>
          </dl>

          {/* Request button only for eligible non-owners (M03.04). */}
          {canRequest && (
            <Link
              to={`/listings/${listing.id}/request`}
              className="rounded-md bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-blue-700"
            >
              Request this item
            </Link>
          )}
          {isOwner && (
            <p className="text-sm text-slate-600">
              This is your listing.{' '}
              {listing.status !== 'archived' && (
                <Link to={`/my-listings/${listing.id}/edit`} className="text-blue-700 underline">Edit listing</Link>
              )}
            </p>
          )}
          {!currentUser && <p className="text-sm text-slate-600">Select a user to request this item.</p>}
        </section>
      </div>

      <section className="mt-6">
        <h2 className="text-lg font-semibold">Description</h2>
        <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{listing.description}</p>
      </section>

      <section className="mt-6">
        <h2 className="mb-2 text-lg font-semibold">Availability</h2>
        <AvailabilityList periods={periods} />
      </section>
      <section className="mt-6">
        <h2 className="mb-2 text-lg font-semibold">Calendar</h2>
        <AvailabilityGrid listingId={listing.id} capacity={listing.quantity} />
      </section>

      {!isOwner && currentUser && (
        <div className="mt-6 flex flex-wrap gap-3">
        <StartConversation listingId={listing.id} otherUserId={listing.providerId} label="Message the owner" />
        <BundleButton listing={listing} />
    </div>
)}

    <section className="mt-6">
      <ListingReviews listingId={listing.id} />
    </section>
  </article>
)
}