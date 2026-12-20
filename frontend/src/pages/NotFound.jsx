import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="rounded-lg bg-white p-8 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-gray-500">The page you are looking for does not exist.</p>
      <Link
        to="/"
        className="mt-4 inline-block rounded bg-blue-700 px-4 py-2 text-white hover:bg-blue-800"
      >
        Back to discovery
      </Link>
    </section>
  );
}