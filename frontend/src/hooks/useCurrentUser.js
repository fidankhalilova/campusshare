import { useUser } from './useUser.js'

// ONE place that adapts Fidan's useUser() to what my pages need.
//   currentUser   the selected user ({ id, name, roles, attributes, ... })
//   refreshUsers  not available yet: UserContext only has reload(), which blanks the whole
//                 app with "Loading users…". Kept as an optional hook point (see COMMIT_AND_PR.md).
export default function useCurrentUser() {
  const { currentUser } = useUser()
  return { currentUser, refreshUsers: undefined }
}
