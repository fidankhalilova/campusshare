import { useEffect } from "react";
import { api, setApiUserId } from "./api/client";
export default function App() {
  useEffect(() => {
    api
      .get("/users")
      .then((r) => {
        console.log(r);
        setApiUserId(r.data[0].id);
        return api.get("/users/me");
      })
      .then(console.log)
      .catch(console.error);
  }, []);
  return <p>check the console</p>;
}
