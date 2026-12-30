import React from "react";
import { STAGE_LABELS } from "../utils/format.js";

export function StageBadge({ status }) {
  const tone =
    status === "offer"
      ? "badge-ok"
      : status === "interview"
        ? "badge-info"
        : status === "assessment"
          ? "badge-warn"
          : status === "rejected"
            ? "badge-crit"
            : "badge-neutral";

  return <span className={`badge ${tone}`}>{STAGE_LABELS[status] || status}</span>;
}

export function PriorityBadge({ priority }) {
  const tone =
    priority === "high"
      ? "badge-crit"
      : priority === "medium"
        ? "badge-warn"
        : "badge-neutral";

  return (
    <span className={`badge ${tone}`} style={{ textTransform: "capitalize" }}>
      {priority}
    </span>
  );
}
