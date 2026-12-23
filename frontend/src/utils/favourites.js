// Each user has their own key, so favourites are never mixed.
export function favouritesKey(userId) {
  return `favourites:${userId}`;
}

// Removes the id if it is in the list, adds it if it is not. No duplicates.
export function toggleId(ids, id) {
  if (ids.includes(id)) return ids.filter((x) => x !== id);
  return [...ids, id];
}
