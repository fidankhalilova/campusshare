import { useContext } from "react";
import { FavouritesContext } from "../context/favouritesContextValue";

export function useFavourites() {
  return useContext(FavouritesContext);
}
