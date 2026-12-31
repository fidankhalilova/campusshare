import { useEffect, useRef, useState } from "react";
import FormField from "../common/FormField";

// Asks the user to confirm an action that cannot be undone, and to explain why.
export default function ReasonDialog({ title, reasonRequired, onConfirm, onClose }) {
  const dialogRef = useRef(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  // showModal() blocks the page behind the dialog and lets Escape close it.
  useEffect(() => {
    dialogRef.current.showModal();
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    if (reasonRequired && reason.trim() === "") {
      setError("Please write a reason.");
      return;
    }
    onConfirm(reason.trim());
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-label={title}
      className="m-auto w-full max-w-md rounded-lg p-6 backdrop:bg-black/40"
    >
      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-gray-600">This cannot be undone.</p>
        <FormField
          as="textarea"
          label={reasonRequired ? "Reason" : "Reason (optional)"}
          name="reason"
          rows={3}
          maxLength={500}
          required={reasonRequired}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          error={error}
        />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded border border-gray-300 px-4 py-2 text-sm">
            Go back
          </button>
          <button type="submit" className="rounded bg-red-700 px-4 py-2 text-sm text-white hover:bg-red-800">
            Confirm
          </button>
        </div>
      </form>
    </dialog>
  );
}
