"use client";

import { useEffect, useState } from "react";
import {
  CART_KEY,
  dishById,
  ghs,
  itemDetail,
  itemUnitPrice,
  loadOrders,
  saveOrders,
  statusLabels,
  type CartItem,
  type Order,
} from "@/lib/data";
import StatusTracker from "@/components/StatusTracker";
import { LogoMark } from "@/components/Logo";

export default function CustomerPage() {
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

  function reorder(order: Order) {
    const cart: CartItem[] = order.items.map((i) => ({ ...i }));
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
    setReordered(order.id);
  }

  const active = orders.filter((o) => o.status < 3);
  const past = orders.filter((o) => o.status === 3);

  return (
    <div>
      <div className="sample-banner">SAMPLE DEMO — Adwoa&apos;s Kitchen is not a real restaurant</div>
      <main className="wrap" style={{ paddingTop: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <LogoMark />
          <h1 style={{ margin: 0 }}>My orders</h1>
        </div>
        <p className="muted">Live status of your orders from this browser — demo only, stored locally.</p>
        <p><a href="/">← Back to menu</a></p>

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
