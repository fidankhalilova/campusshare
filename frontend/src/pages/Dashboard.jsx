import ErrorMessage from "../components/common/ErrorMessage";
import Spinner from "../components/common/Spinner";
import StatCard from "../components/dashboard/StatCard";
import NeedsAttention from "../components/transactions/NeedsAttention";
import { useAllTransactions } from "../hooks/useAllTransactions";
import { useUser } from "../hooks/useUser";
import { dashboardStats } from "../utils/dashboardStats";
import { formatAzn } from "../utils/money";

export default function Dashboard() {
  const { currentUser } = useUser();
  const { transactions, loading, error, refetch } = useAllTransactions();

  if (loading) return <Spinner label="Loading dashboard…" />;
  if (error) return <ErrorMessage message={error.message} onRetry={refetch} />;

  const stats = dashboardStats(transactions, currentUser.id);

  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Dashboard</h1>
      <ul className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Borrowed" value={stats.borrowed} hint="Items I collected" />
        <StatCard label="Lent" value={stats.lent} hint="My items others collected" />
        <StatCard label="Overdue" value={stats.overdue} hint="Not returned on time" />
        <StatCard label="Upcoming returns" value={stats.upcomingReturns} hint="Still in use, not late" />
        <StatCard label="Earnings" value={formatAzn(stats.earnings)} hint="Simulated, returned rentals" />
      </ul>
      <NeedsAttention transactions={transactions} />
    </section>
  );
}
