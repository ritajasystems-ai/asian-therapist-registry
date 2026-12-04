"use client";

import type { CSSProperties, FormEvent } from "react";

const btn: CSSProperties = {
  background: "none",
  border: "none",
  fontSize: 12,
  cursor: "pointer",
  padding: 0,
  fontFamily: "inherit",
  marginRight: 10,
};

/**
 * Pause / Reject buttons for the clinicians list.
 * Asks for confirmation and a reason before the form is sent. The reason is
 * emailed to the clinician by the verify route, so the admin sees that in the prompt.
 */
export default function RowActions({
  id,
  name,
  redirectTo,
  canPause,
  canReject,
}: {
  id: string;
  name: string;
  redirectTo: string;
  canPause: boolean;
  canReject: boolean;
}) {
  function guard(e: FormEvent<HTMLFormElement>, verb: "Pause" | "Reject", defaultReason: string) {
    const form = e.currentTarget;
    const consequence =
      verb === "Pause"
        ? "They will be hidden from the public directory until you restore them."
        : "They will be marked as rejected and will not appear in the directory.";
    if (!window.confirm(`${verb} ${name}?\n\n${consequence}`)) {
      e.preventDefault();
      return;
    }
    const reason = window.prompt("Reason (this is emailed to the clinician):", defaultReason);
    if (!reason || !reason.trim()) {
      e.preventDefault();
      return;
    }
    (form.elements.namedItem("reason") as HTMLInputElement).value = reason.trim();
  }

  return (
    <>
      {canPause && (
        <form
          action="/api/admin/verify"
          method="POST"
          style={{ display: "inline" }}
          onSubmit={(e) => guard(e, "Pause", "Paused by admin for review.")}
        >
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="action" value="pause" />
          <input type="hidden" name="reason" defaultValue="" />
          <input type="hidden" name="redirect_to" value={redirectTo} />
          <button type="submit" style={{ ...btn, color: "#F59E0B" }}>Pause</button>
        </form>
      )}
      {canReject && (
        <form
          action="/api/admin/verify"
          method="POST"
          style={{ display: "inline" }}
          onSubmit={(e) => guard(e, "Reject", "Rejected by admin from the clinicians list.")}
        >
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="action" value="reject" />
          <input type="hidden" name="reason" defaultValue="" />
          <input type="hidden" name="redirect_to" value={redirectTo} />
          <button type="submit" style={{ ...btn, color: "#F43F5E", marginRight: 0 }}>Reject</button>
        </form>
      )}
    </>
  );
}
