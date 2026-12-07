"use client";

/* Adwoa's Kitchen — v2 admin (rebuilt 7 Dec 2026 from adwoa-v2.figcraft).
   KPI dashboard + orders table + menu management. Demo login is shown
   on the page; login is demo-only with a generic error message. All
   figures come from the real stored orders — nothing invented. */

import { useEffect, useMemo, useState } from "react";
import {
  MENU,
  dishById,
  ghs,
  itemDetail,
  itemUnitPrice,
  loadOrders,
  loadSoldOut,
  saveOrders,
  saveSoldOut,
  statusLabels,
  type Order,
  type OrderStatus,
} from "@/lib/data";
import StatusTracker from "@/components/StatusTracker";
import { LogoMark } from "@/components/Logo";

const DEMO_EMAIL = "demo@adwoaskitchen.com";
const DEMO_PASSWORD = "demo123";

type StatusFilter = "all" | "0" | "1" | "2" | "3";
type FulfilmentFilter = "all" | "delivery" | "pickup";

export default function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  /* A4: fields are genuinely pre-filled with the demo credentials (real
     values, not placeholders that only look filled). */
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [loginError, setLoginError] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [soldOut, setSoldOut] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [fulfilmentFilter, setFulfilmentFilter] = useState<FulfilmentFilter>("all");
  const [search, setSearch] = useState("");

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

  const kpis = useMemo(() => {
    const today = new Date().toDateString();
    const todays = orders.filter((o) => new Date(o.placedAt).toDateString() === today);
    const revenue = todays.reduce((s, o) => s + o.total, 0);
    const newCount = orders.filter((o) => o.status === 0).length;
    const avg = todays.length > 0 ? Math.round(revenue / todays.length) : 0;
    return { total: todays.length, revenue, newCount, avg };
  }, [orders]);

  const byStatus = useMemo(() => {
    const counts = [0, 1, 2, 3].map((s) => orders.filter((o) => o.status === s).length);
    const max = Math.max(1, ...counts);
    return { counts, max };
  }, [orders]);

  const byFulfilment = useMemo(() => {
    const delivery = orders.filter((o) => o.fulfilment === "delivery");
    const pickup = orders.filter((o) => o.fulfilment === "pickup");
    return {
      delivery: { n: delivery.length, revenue: delivery.reduce((s, o) => s + o.total, 0) },
      pickup: { n: pickup.length, revenue: pickup.reduce((s, o) => s + o.total, 0) },
    };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== Number(statusFilter)) return false;
      if (fulfilmentFilter !== "all" && o.fulfilment !== fulfilmentFilter) return false;
      if (q && !`${o.id} ${o.customerName} ${o.phone}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [orders, statusFilter, fulfilmentFilter, search]);

  if (!loggedIn) {
    return (
      <div>
        <div className="sample-banner">SAMPLE DEMO — Adwoa&apos;s Kitchen is not a real restaurant</div>
        <main className="wrap" style={{ paddingTop: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <LogoMark />
            <h1 style={{ margin: 0, fontSize: 30 }}>Restaurant admin</h1>
          </div>
          <p className="muted">Adwoa&apos;s Kitchen — orders board &amp; menu management (demo).</p>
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

  const newOrders = orders.filter((o) => o.status === 0);

  return (
    <div>
      <div className="sample-banner">SAMPLE DEMO — Adwoa&apos;s Kitchen is not a real restaurant</div>
      <main className="wrap-wide" style={{ paddingTop: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <LogoMark />
            <div>
              <h1 style={{ margin: 0, fontSize: 30 }}>Orders board</h1>
              <p className="muted" style={{ margin: 0 }}>Adwoa&apos;s Kitchen — {newOrders.length} new order{newOrders.length === 1 ? "" : "s"} waiting</p>
            </div>
          </div>
          <button className="btn-ghost" onClick={() => setLoggedIn(false)}>Sign out</button>
        </div>

        <div className="kpi-grid" aria-label="Today's figures">
          <div className="kpi-card" data-accent="true">
            <p className="kpi-label">Orders today</p>
            <div className="kpi-value">{kpis.total}</div>
            <p className="kpi-sub">{kpis.newCount} new waiting</p>
          </div>
          <div className="kpi-card">
            <p className="kpi-label">Revenue today</p>
            <div className="kpi-value">{ghs(kpis.revenue)}</div>
            <p className="kpi-sub">from today&apos;s orders</p>
          </div>
          <div className="kpi-card">
            <p className="kpi-label">Average order</p>
            <div className="kpi-value">{ghs(kpis.avg)}</div>
            <p className="kpi-sub">today</p>
          </div>
          <div className="kpi-card">
            <p className="kpi-label">Sold out dishes</p>
            <div className="kpi-value">{soldOut.length} / {MENU.length}</div>
            <p className="kpi-sub">on the menu</p>
          </div>
        </div>

        <div className="card" aria-label="Orders by status">
          <h2 style={{ margin: "0 0 4px", fontSize: 18, fontFamily: "var(--font-body)" }}>Orders by status</h2>
          <p className="muted" style={{ margin: "0 0 8px" }}>
            Delivery {byFulfilment.delivery.n} orders ({ghs(byFulfilment.delivery.revenue)}) · Pickup {byFulfilment.pickup.n} orders ({ghs(byFulfilment.pickup.revenue)})
          </p>
          <div className="chart">
            {["Received", "Preparing", "On its way / Ready", "Delivered / Collected"].map((label, i) => (
              <div key={label} className="chart-col">
                <span className="chart-count">{byStatus.counts[i]}</span>
                <div
                  className="chart-bar"
                  data-dim={byStatus.counts[i] === 0}
                  style={{ height: `${Math.max(5, (byStatus.counts[i] / byStatus.max) * 100)}%` }}
                  role="img"
                  aria-label={`${label}: ${byStatus.counts[i]} orders`}
                />
                <span className="chart-label">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <h2 style={{ fontSize: 20, margin: "24px 0 0" }}>Incoming orders</h2>

        <div className="filter-bar" role="search" aria-label="Filter orders">
          <div className="field">
            <label htmlFor="order-search">Search by name, order number or phone</label>
            <input
              id="order-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g. Ama, AK-1001, 024…"
            />
          </div>
          <div className="field">
            <label htmlFor="status-filter">Status</label>
            <select id="status-filter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}>
              <option value="all">All statuses</option>
              <option value="0">Received</option>
              <option value="1">Preparing</option>
              <option value="2">On its way / Ready</option>
              <option value="3">Delivered / Collected</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="fulfilment-filter">Fulfilment</label>
            <select id="fulfilment-filter" value={fulfilmentFilter} onChange={(e) => setFulfilmentFilter(e.target.value as FulfilmentFilter)}>
              <option value="all">Delivery + pickup</option>
              <option value="delivery">Delivery only</option>
              <option value="pickup">Pickup only</option>
            </select>
          </div>
        </div>
        <p className="muted" aria-live="polite">
          Showing {filtered.length} of {orders.length} orders.
        </p>

        {filtered.length === 0 && (
          <div className="card">
            <p style={{ margin: 0 }}>No orders match these filters. Clear the search or choose a different status.</p>
          </div>
        )}
        {filtered.map((order) => {
          const labels = statusLabels(order);
          const isNew = order.status === 0;
          return (
            <div
              key={order.id}
              className="card order-card"
              data-new={isNew}
              onClick={() => setSelectedId(selectedId === order.id ? null : order.id)}
              role="button"
              tabIndex={0}
              aria-expanded={selectedId === order.id}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedId(selectedId === order.id ? null : order.id);
                }
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <div>
                  <strong style={{ fontSize: 17 }}>{order.id}</strong>
                  {isNew && <span className="badge-new">NEW</span>}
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
                  const detail = itemDetail(item);
                  return (
                    <div key={item.dishId + (item.key ?? "")} style={{ fontSize: 14, padding: "3px 0" }}>
                      {item.qty} × {dish?.name ?? item.dishId} · {ghs(itemUnitPrice(item) * item.qty)}
                      {detail && <span className="muted"> — {detail}</span>}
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
                {isOut && <span className="badge-soldout">SOLD OUT</span>}
              </div>
              <button
                className="btn-ghost btn-small"
                style={isOut ? { borderColor: "var(--accent-strong)", color: "var(--accent-dark)" } : undefined}
                onClick={() => toggleSoldOut(dish.id)}
                aria-pressed={isOut}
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
