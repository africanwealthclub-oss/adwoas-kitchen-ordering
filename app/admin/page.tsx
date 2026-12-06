"use client";

import { useEffect, useState } from "react";
import {
  MENU,
  dishById,
  ghs,
  loadOrders,
  loadSoldOut,
  saveOrders,
  saveSoldOut,
  statusLabels,
  type Order,
  type OrderStatus,
} from "@/lib/data";
import StatusTracker from "@/components/StatusTracker";

const DEMO_EMAIL = "demo@adwoaskitchen.com";
const DEMO_PASSWORD = "demo123";

export default function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [soldOut, setSoldOut] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    setOrders(loadOrders());
    setSoldOut(loadSoldOut());
    const onStorage = (e: StorageEvent) => {
      if (e.key === "adwoa-orders") setOrders(loadOrders());
      if (e.key === "adwoa-soldout") setSoldOut(loadSoldOut());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function login() {
    if (email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
      setLoggedIn(true);
      setLoginError("");
    } else {
      setLoginError("Wrong demo login. Use the demo details shown on this page.");
    }
  }

  function advance(order: Order) {
    if (order.status >= 3) return;
    const next = { ...order, status: (order.status + 1) as OrderStatus };
    const updated = orders.map((o) => (o.id === order.id ? next : o));
    setOrders(updated);
    saveOrders(updated);
  }

  function toggleSoldOut(dishId: string) {
    const next = soldOut.includes(dishId)
      ? soldOut.filter((id) => id !== dishId)
      : [...soldOut, dishId];
    setSoldOut(next);
    saveSoldOut(next);
  }

  if (!loggedIn) {
    return (
      <div>
        <div className="sample-banner">SAMPLE DEMO — Adwoa&apos;s Kitchen is not a real restaurant</div>
        <main className="wrap" style={{ paddingTop: 40 }}>
          <h1 style={{ margin: "0 0 4px" }}>Restaurant admin</h1>
          <p className="muted">Adwoa&apos;s Kitchen — orders board &amp; menu management (demo).</p>
          <div className="card">
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="demo@adwoaskitchen.com" autoComplete="email" />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="demo123" autoComplete="current-password" />
            </div>
            {loginError && <p style={{ color: "#c0392b" }}>{loginError}</p>}
            <button className="btn" onClick={login}>Sign in</button>
          </div>
          <div className="card" style={{ background: "#fff1e8" }}>
            <strong>Demo login</strong>
            <p style={{ margin: "6px 0 0" }}>Email: <code>{DEMO_EMAIL}</code><br />Password: <code>{DEMO_PASSWORD}</code></p>
          </div>
        </main>
      </div>
    );
  }

  const newOrders = orders.filter((o) => o.status === 0);
  const selected = orders.find((o) => o.id === selectedId) ?? null;

  return (
    <div>
      <div className="sample-banner">SAMPLE DEMO — Adwoa&apos;s Kitchen is not a real restaurant</div>
      <main className="wrap-wide" style={{ paddingTop: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <div>
            <h1 style={{ margin: "0 0 4px" }}>Orders board</h1>
            <p className="muted" style={{ margin: 0 }}>Adwoa&apos;s Kitchen — {newOrders.length} new order{newOrders.length === 1 ? "" : "s"} waiting</p>
          </div>
          <button className="btn-ghost" onClick={() => setLoggedIn(false)}>Sign out</button>
        </div>

        <h2 style={{ fontSize: 20, margin: "24px 0 12px" }}>Incoming orders</h2>
        {orders.length === 0 && <p className="muted">No orders yet.</p>}
        {orders.map((order) => {
          const labels = statusLabels(order);
          const isNew = order.status === 0;
          return (
            <div
              key={order.id}
              className="card"
              style={{
                borderColor: isNew ? "var(--accent)" : "var(--line)",
                borderWidth: isNew ? 2 : 1,
                background: isNew ? "#fff6ef" : "#fff",
                cursor: "pointer",
              }}
              onClick={() => setSelectedId(selectedId === order.id ? null : order.id)}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <div>
                  <strong style={{ fontSize: 17 }}>{order.id}</strong>
                  {isNew && <span style={{ marginLeft: 8, background: "var(--accent)", color: "#fff", fontSize: 11, fontWeight: 800, padding: "3px 8px", borderRadius: 999 }}>NEW</span>}
                  {order.isSample && <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>sample</span>}
                  <div style={{ marginTop: 4 }}>
                    {order.customerName} · {order.phone}
                  </div>
                  <div className="muted" style={{ fontSize: 13 }}>
                    {order.fulfilment === "delivery"
                      ? `Delivery to ${order.address}, ${order.area}`
                      : `Pickup at ${order.pickupTime}`} ·{" "}
                    {order.payment === "momo" ? "Mobile Money" : order.payment === "card" ? "Card" : "Cash on delivery"} ·{" "}
                    {new Date(order.placedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="price">{ghs(order.total)}</div>
                  <div className="muted" style={{ fontSize: 13 }}>{labels[order.status]}</div>
                </div>
              </div>

              <div style={{ marginTop: 10 }}>
                {order.items.map((item) => {
                  const dish = dishById(item.dishId);
                  return (
                    <div key={item.dishId} style={{ fontSize: 14, padding: "3px 0" }}>
                      {item.qty} × {dish?.name ?? item.dishId}
                      {item.note && <span className="muted"> — note: {item.note}</span>}
                    </div>
                  );
                })}
              </div>

              <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }} onClick={(e) => e.stopPropagation()}>
                <button className="btn btn-small" onClick={() => advance(order)} disabled={order.status >= 3}>
                  {order.status >= 3 ? labels[3] + " ✓" : `Mark: ${labels[order.status + 1]}`}
                </button>
                {selectedId === order.id && (
                  <span className="muted" style={{ alignSelf: "center" }}>Tap the card again to hide the tracker.</span>
                )}
              </div>

              {selectedId === order.id && (
                <div style={{ marginTop: 14 }} onClick={(e) => e.stopPropagation()}>
                  <StatusTracker order={order} />
                </div>
              )}
            </div>
          );
        })}

        <h2 style={{ fontSize: 20, margin: "28px 0 12px" }}>Menu management</h2>
        <p className="muted">Mark a dish sold out and it disappears from ordering on the public menu instantly — one menu, owned by you.</p>
        {MENU.map((dish) => {
          const isOut = soldOut.includes(dish.id);
          return (
            <div key={dish.id} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, opacity: isOut ? 0.6 : 1 }}>
              <div>
                <strong style={{ textDecoration: isOut ? "line-through" : "none" }}>{dish.name}</strong>
                <span className="muted" style={{ marginLeft: 8 }}>{dish.category} · {ghs(dish.price)}</span>
                {isOut && <span style={{ marginLeft: 8, background: "#2b2118", color: "#fff", fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 999 }}>SOLD OUT</span>}
              </div>
              <button
                className="btn-ghost btn-small"
                style={isOut ? { borderColor: "var(--accent)", color: "var(--accent-dark)" } : undefined}
                onClick={() => toggleSoldOut(dish.id)}
              >
                {isOut ? "Back on menu" : "Mark sold out"}
              </button>
            </div>
          );
        })}

        <p className="muted" style={{ marginTop: 28, fontSize: 12, textAlign: "center" }}>
          Demo admin — orders and menu changes are stored in this browser only (localStorage).
        </p>
      </main>
    </div>
  );
}
