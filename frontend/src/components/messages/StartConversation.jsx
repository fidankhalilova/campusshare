import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendMessage, startConversation } from "../../api/messages";
import { useMessages } from "../../hooks/useMessages";
import { useUser } from "../../hooks/useUser";

const MAX = 1000;

export default function StartConversation({ listingId, transactionId, otherUserId, label = "Message" }) {
  const { currentUser } = useUser();
  const { refresh } = useMessages();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [showError, setShowError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [createdId, setCreatedId] = useState(null); 

  if (otherUserId === currentUser.id) return null; 

  const trimmed = text.trim();
  const validationError =
    trimmed.length === 0 ? "Write a message first." : trimmed.length > MAX ? `At most ${MAX} characters.` : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setShowError(true);
    if (validationError || submitting) return;
    setSubmitting(true);
    setServerError(null);
    try {
      let id = createdId;
      if (!id) {
        const conversation = await startConversation(transactionId ? { transactionId } : { listingId });
        id = conversation.id;
        setCreatedId(id);
      }
      await sendMessage(id, trimmed);
      refresh();
      navigate(`/messages/${id}`);
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
  }

  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded border border-blue-700 px-3 py-1.5 text-sm text-blue-700 hover:bg-blue-50"
      >
        {label}
      </button>
    );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-2 rounded-lg border border-gray-200 bg-white p-3">
      <label htmlFor="first-message" className="block text-sm font-medium">First message</label>
      <textarea
        id="first-message"
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full rounded border border-gray-300 p-2"
      />
      {showError && validationError && <p role="alert" className="text-sm text-red-700">{validationError}</p>}
      {serverError && <p role="alert" className="text-sm text-red-700">{serverError}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded bg-blue-700 px-4 py-2 text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {submitting ? "Sending…" : "Send"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="rounded border border-gray-300 px-4 py-2">
          Cancel
        </button>
      </div>
    </form>
  );
}