import { useFavourites } from "../../hooks/useFavourites";

export default function FavouriteButton({ listingId }) {
  const { isFavourite, toggleFavourite } = useFavourites();
  const saved = isFavourite(listingId);

  return (
    <button
      type="button"
      onClick={() => toggleFavourite(listingId)}
      aria-label={saved ? "Remove from favourites" : "Add to favourites"}
      className="text-2xl leading-none text-red-600"
    >
      {saved ? "♥" : "♡"}
    </button>
  );
}
