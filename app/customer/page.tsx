"use client";

/* Adwoa's Kitchen — v2 customer "My orders" (rebuilt 7 Dec 2026).
   Demo login (same credentials as admin, shown on the page) gates the
   order list; each order shows live tracking and "Order this again",
   which refills the public cart. */

import { useEffect, useState } from "react";
import {
  CART_KEY,
  dishById,
  ghs,
  itemDetail,
  itemUnitPrice,
  loadOrders,
  statusLabels,
  type CartItem,
  type Order,
} from "@/lib/data";
import StatusTracker from "@/components/StatusTracker";
import { LogoMark } from "@/components/Logo";

const DEMO_EMAIL = "demo@adwoaskitchen.com";
const DEMO_PASSWORD = "demo123";

export default function CustomerPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  /* A4: fields are genuinely pre-filled with the demo credentials (real
     values, not placeholders that only look filled). */
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [loginError, setLoginError] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [reordered, setReordered] = useState<string | null>(null);

  useEffect(() => {
    setOrders(loadOrders());
    const onStorage = (e: StorageEvent) => {
      if (e.key === "adwoa-orders") setOrders(loadOrders());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function login() {
    if (email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
      setLoggedIn(true);
      setLoginError("");
    } else {
      setLoginError("Email or password incorrect. Use the demo details shown on this page.");
    }
  }

  /* A4: one-click demo login — signs in as the demo account immediately,
     no typing needed. */
  function demoLogin() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setLoginError("");
    setLoggedIn(true);
  }

  function reorder(order: Order) {
    const cart: CartItem[] = order.items.map((i) => ({ ...i }));
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
    setReordered(order.id);
  }

  if (!loggedIn) {
    return (
      <div>
        <div className="sample-banner">SAMPLE DEMO — Adwoa&apos;s Kitchen is not a real restaurant</div>
        <main className="wrap" style={{ paddingTop: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <LogoMark />
            <h1 style={{ margin: 0, fontSize: 30 }}>My orders</h1>
          </div>
          <p className="muted">Sign in with the demo account to see your orders and track them live.</p>
          <form
            className="card"
            onSubmit={(e) => {
              e.preventDefault();
              login();
            }}
          >
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" autoComplete="email" />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" autoComplete="current-password" />
            </div>
            {loginError && <p role="alert" style={{ color: "var(--danger)" }}>{loginError}</p>}
            <button className="btn" type="submit">Sign in</button>
            <button className="btn-ghost" type="button" style={{ marginTop: 8 }} onClick={demoLogin}>Demo login</button>
          </form>
          <div className="card" style={{ background: "var(--accent-soft)" }}>
            <strong>Demo login</strong>
            <p style={{ margin: "6px 0 0" }}>Email: <code>{DEMO_EMAIL}</code><br />Password: <code>{DEMO_PASSWORD}</code></p>
          </div>
          <p><a href="/">← Back to menu</a></p>
        </main>
      </div>
    );
  }

  const active = orders.filter((o) => o.status < 3);
  const past = orders.filter((o) => o.status === 3);

  return (
    <div>
      <div className="sample-banner">SAMPLE DEMO — Adwoa&apos;s Kitchen is not a real restaurant</div>
      <main className="wrap" style={{ paddingTop: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <LogoMark />
          <h1 style={{ margin: 0, fontSize: 30 }}>My orders</h1>
        </div>
        <p className="muted">Live status of your orders from this browser — demo only, stored locally.</p>
        <p><a href="/">← Back to menu</a> · <button className="btn-ghost btn-small" onClick={() => setLoggedIn(false)}>Sign out</button></p>

        {orders.length === 0 && (
          <div className="card">
            <p style={{ margin: 0 }}>You have no orders yet. Place your first order from the menu.</p>
          </div>
        )}

        {active.length > 0 && (
          <>
            <h2 style={{ fontSize: 18, margin: "20px 0 10px" }}>On the way</h2>
            {active.map((order) => (
              <OrderCard key={order.id} order={order} reordered={reordered} onReorder={reorder} />
            ))}
          </>
        )}

        {past.length > 0 && (
          <>
            <h2 style={{ fontSize: 18, margin: "20px 0 10px" }}>Order history</h2>
            {past.map((order) => (
              <OrderCard key={order.id} order={order} reordered={reordered} onReorder={reorder} />
            ))}
          </>
        )}

        <p className="muted" style={{ textAlign: "center", marginTop: 28, fontSize: 12 }}>
          Demo only: orders live in this browser (localStorage) and are not sent to any restaurant.
        </p>
      </main>
    </div>
  );
}

function OrderCard({
  order,
  reordered,
  onReorder,
}: {
  order: Order;
  reordered: string | null;
  onReorder: (o: Order) => void;
}) {
  const labels = statusLabels(order);
  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
        <div>
          <strong style={{ fontSize: 17 }}>{order.id}</strong>
          {order.isSample && <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>sample order</span>}
          <div className="muted" style={{ fontSize: 13 }}>
            {new Date(order.placedAt).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} ·{" "}
            {order.fulfilment === "delivery" ? `Delivery to ${order.area}` : `Pickup ${order.pickupTime}`} ·{" "}
            {order.payment === "momo" ? "Mobile Money" : order.payment === "card" ? "Card" : "Cash on delivery"}
          </div>
        </div>
        <div className="price">{ghs(order.total)}</div>
      </div>

      <div style={{ margin: "10px 0" }}>
        {order.items.map((item) => {
          const dish = dishById(item.dishId);
          const detail = itemDetail(item);
          return (
            <div key={item.dishId + (item.key ?? "")} style={{ fontSize: 14, padding: "3px 0" }}>
              {item.qty} × {dish?.name ?? item.dishId} · {ghs(itemUnitPrice(item) * item.qty)}
              {detail && <span className="muted"> — {detail}</span>}
            </div>
          );
        })}
      </div>

      <StatusTracker order={order} />

      <div style={{ marginTop: 14 }}>
        {reordered === order.id ? (
          <a href="/" className="btn" style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
            Added to your order — go to menu →
          </a>
        ) : (
          <button className="btn-ghost" onClick={() => onReorder(order)}>
            Order this again
          </button>
        )}
      </div>
    </div>
  );
}
