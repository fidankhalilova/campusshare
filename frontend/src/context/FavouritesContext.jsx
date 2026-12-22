import { useLocalStorage } from "../hooks/useLocalStorage";
import { favouritesKey, toggleId } from "../utils/favourites";
import { FavouritesContext } from "./favouritesContextValue";

export function FavouritesProvider({ userId, children }) {
  const [favourites, setFavourites] = useLocalStorage(favouritesKey(userId), []);

  function toggleFavourite(id) {
    setFavourites(toggleId(favourites, id));
  }

  function isFavourite(id) {
    return favourites.includes(id);
  }

  return (
    <FavouritesContext.Provider value={{ favourites, toggleFavourite, isFavourite }}>
      {children}
    </FavouritesContext.Provider>
  );
}
