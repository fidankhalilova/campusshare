import { useState } from "react";
import { useUser } from "../../hooks/useUser";
import { allowedActions } from "../../utils/statuses";
import ReasonDialog from "./ReasonDialog";

// These actions end the transaction, so we open a dialog first.
const DIALOGS = {
  reject: { title: "Reject this request?", reasonRequired: true },
  cancel: { title: "Cancel this rental?", reasonRequired: true },
  withdraw: { title: "Withdraw your request?", reasonRequired: false },
};

// Shows only the buttons this user can use for the current status.
// onAction(newStatus, reason) is called when the user chooses an action.
export default function TransactionActions({ transaction, saving, onAction }) {
  const { currentUser } = useUser();
  const [openAction, setOpenAction] = useState(null);

  const role = transaction.providerId === currentUser.id ? "provider" : "consumer";
  const actions = allowedActions(transaction.status, role);

  function handleClick(action) {
    if (DIALOGS[action.name]) setOpenAction(action);
    else onAction(action.to);
  }

  function handleConfirm(reason) {
    setOpenAction(null);
    onAction(openAction.to, reason);
  }

  if (actions.length === 0) return null;

  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {actions.map((action) => (
        <button
          key={action.name}
          type="button"
          disabled={saving}
          onClick={() => handleClick(action)}
          className={`rounded px-4 py-2 text-sm font-medium disabled:opacity-50 ${
            DIALOGS[action.name]
              ? "border border-red-300 bg-white text-red-700 hover:bg-red-50"
              : "bg-blue-700 text-white hover:bg-blue-800"
          }`}
        >
          {action.label}
        </button>
      ))}

      {openAction && (
        <ReasonDialog
          {...DIALOGS[openAction.name]}
          onConfirm={handleConfirm}
          onClose={() => setOpenAction(null)}
        />
      )}
    </div>
  );
}
