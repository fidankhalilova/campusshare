import { Link } from "react-router-dom";
import { assetUrl } from "../../api/client";
import { formatAzn } from "../../utils/money";

export default function ListingCard({ listing, action }) {
  const {
    id,
    title,
    images,
    price,
    pricingUnit,
    quantity,
    availableQuantity,
    attributes,
    requestable,
    footer
  } = listing;

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white">
      <Link to={`/listings/${id}`}>
        <img
          src={assetUrl(images?.[0])}
          alt={title}
          loading="lazy"
          className="h-40 w-full bg-gray-100 object-cover"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-semibold leading-tight">
            <Link to={`/listings/${id}`} className="hover:underline">
              {title}
            </Link>
          </h2>
          {action}
        </div>
        <p className="text-sm font-medium text-blue-700">
          {price === 0 ? "Free" : `${formatAzn(price)} / ${pricingUnit}`}
        </p>
        <p className="text-sm capitalize text-gray-600">
          {attributes?.condition} · {availableQuantity} of {quantity} available
        </p>
        {!requestable && (
          <span className="mt-auto w-fit rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-700">
            Unavailable
          </span>
        )}
        {footer && <div className="mt-auto pt-1">{footer}</div>}
      </div>
    </article>
  );
}
