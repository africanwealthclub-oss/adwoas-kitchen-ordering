"use client";

import type { Order } from "@/lib/data";
import { statusLabels } from "@/lib/data";

export default function StatusTracker({ order }: { order: Order }) {
  const labels = statusLabels(order);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        {labels.map((label, i) => {
          const done = i <= order.status;
          const current = i === order.status;
          return (
            <div key={label} style={{ flex: 1, textAlign: "center" }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  margin: "0 auto 6px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: 14,
                  background: done ? "#e96832" : "#f0e2cf",
                  color: done ? "#fff" : "#7a6a5c",
                  border: current ? "3px solid #ffd9c2" : "3px solid transparent",
                }}
              >
                {done ? "✓" : i + 1}
              </div>
              <div style={{ fontSize: 11, fontWeight: current ? 800 : 500, color: done ? "#2b2118" : "#7a6a5c" }}>
                {label}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ height: 6, background: "#f0e2cf", borderRadius: 999, overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            width: `${((order.status + 1) / labels.length) * 100}%`,
            background: "#e96832",
            borderRadius: 999,
            transition: "width 0.4s",
          }}
        />
      </div>
      <p style={{ margin: "10px 0 0", fontSize: 14 }}>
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
