// One number on the dashboard with a short explanation.
export default function StatCard({ label, value, hint }) {
  return (
    <li className="rounded-lg border border-gray-200 bg-white p-4">
      <p className="text-sm text-gray-600">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
      <p className="text-xs text-gray-500">{hint}</p>
    </li>
  );
}
