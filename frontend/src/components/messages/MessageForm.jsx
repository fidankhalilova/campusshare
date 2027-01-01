import { useState } from "react";
import { sendMessage } from "../../api/messages";

const MAX = 1000;

export default function MessageForm({ conversationId, onSent }) {
  const [text, setText] = useState("");
  const [showError, setShowError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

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
      await sendMessage(conversationId, trimmed);
      setText("");
      setShowError(false);
      onSent();
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-2">
      <label htmlFor="message-text" className="sr-only">Message</label>
      <textarea
        id="message-text"
        rows={2}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a message"
        className="w-full rounded border border-gray-300 p-2"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-gray-500">{text.length} / {MAX}</span>
        <button
          type="submit"
          disabled={submitting}
          className="rounded bg-blue-700 px-4 py-2 text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {submitting ? "Sending…" : "Send"}
        </button>
      </div>
      {showError && validationError && <p role="alert" className="text-sm text-red-700">{validationError}</p>}
      {serverError && <p role="alert" className="text-sm text-red-700">{serverError}</p>}
    </form>
  );
}