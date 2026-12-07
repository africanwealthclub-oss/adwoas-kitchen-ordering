"use client";

import type { Order } from "@/lib/data";
import { statusLabels } from "@/lib/data";

export default function StatusTracker({ order }: { order: Order }) {
  const labels = statusLabels(order);
  return (
    <div>
      <ol className="tracker" aria-label={`Order ${order.id} status: ${labels[order.status]}`}>
        {labels.map((label, i) => {
          const done = i <= order.status;
          const current = i === order.status;
          return (
            <li key={label} data-done={done} data-current={current} aria-current={current ? "step" : undefined}>
              <div className="tracker-dot" aria-hidden="true">
                {done ? "✓" : i + 1}
              </div>
              <div className="tracker-label">{label}</div>
            </li>
          );
        })}
      </ol>
      <div className="tracker-bar" aria-hidden="true">
        <div
          className="tracker-fill"
          style={{ width: `${((order.status + 1) / labels.length) * 100}%` }}
        />
      </div>
      <p style={{ margin: "10px 0 0", fontSize: 14 }} aria-live="polite">
        <strong>{labels[order.status]}</strong>
        {order.status < 3 && (
          <span className="muted">
            {" "}— {order.fulfilment === "delivery" ? "about 45–60 minutes from ordering" : "about 25 minutes from ordering"}
          </span>
        )}
      </p>
    </div>
  );
}
