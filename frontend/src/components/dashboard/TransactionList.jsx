import TransactionRow from "../transactions/TransactionRow";

// Each row is a link to the transaction details page.
export default function TransactionList({ transactions, emptyText }) {
  if (transactions.length === 0) return <p className="text-sm text-gray-600">{emptyText}</p>;

  return (
    <ul className="grid gap-3">
      {transactions.map((transaction) => (
        <li key={transaction.id}>
          <TransactionRow transaction={transaction} />
        </li>
      ))}
    </ul>
  );
}
