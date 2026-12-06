"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CART_KEY,
  CATEGORIES,
  DELIVERY_AREAS,
  DELIVERY_FEE,
  MENU,
  PICKUP_SLOTS,
  ghs,
  loadOrders,
  loadSoldOut,
  nextOrderNumber,
  saveOrders,
  type CartItem,
  type Category,
  type Dish,
  type Order,
} from "@/lib/data";
import StatusTracker from "@/components/StatusTracker";

type View = "menu" | "checkout" | "confirmation";

export default function Home() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [soldOut, setSoldOut] = useState<string[]>([]);
  const [category, setCategory] = useState<Category>("Breakfast");
  const [fulfilment, setFulfilment] = useState<"delivery" | "pickup">("delivery");
  const [view, setView] = useState<View>("menu");
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [liveOrder, setLiveOrder] = useState<Order | null>(null);
  const [showNoteFor, setShowNoteFor] = useState<string | null>(null);

  // Checkout form
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState(DELIVERY_AREAS[0]);
  const [pickupTime, setPickupTime] = useState(PICKUP_SLOTS[0]);
  const [payment, setPayment] = useState<"momo" | "card" | "cash">("momo");
  const [momoNumber, setMomoNumber] = useState("");
  const [formError, setFormError] = useState("");
  const [placing, setPlacing] = useState(false);

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    setSoldOut(loadSoldOut());
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) setCart(JSON.parse(raw) as CartItem[]);
    } catch {
      /* ignore */
    }
    loadOrders(); // seeds sample orders on first load
    const onStorage = (e: StorageEvent) => {
      if (e.key === "adwoa-soldout") setSoldOut(loadSoldOut());
      if (e.key === "adwoa-orders" && placedOrder) {
        const orders = loadOrders();
        const updated = orders.find((o) => o.id === placedOrder.id);
        if (updated) setLiveOrder(updated);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [placedOrder]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  const visibleMenu = useMemo(
    () => MENU.filter((d) => !soldOut.includes(d.id)),
    [soldOut]
  );
  const soldOutDishes = useMemo(
    () => MENU.filter((d) => soldOut.includes(d.id)),
    [soldOut]
  );

  const cartCount = cart.reduce((n, i) => n + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => {
    const dish = MENU.find((d) => d.id === i.dishId);
    return sum + (dish ? dish.price * i.qty : 0);
  }, 0);
  const deliveryFee = fulfilment === "delivery" && cart.length > 0 ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  function qtyOf(dishId: string): number {
    return cart.find((i) => i.dishId === dishId)?.qty ?? 0;
  }
  function noteOf(dishId: string): string {
    return cart.find((i) => i.dishId === dishId)?.note ?? "";
  }
  function addDish(dish: Dish) {
    setCart((c) => {
      const existing = c.find((i) => i.dishId === dish.id);
      if (existing) return c.map((i) => (i.dishId === dish.id ? { ...i, qty: i.qty + 1 } : i));
      return [...c, { dishId: dish.id, qty: 1, note: "" }];
    });
  }
  function changeQty(dishId: string, delta: number) {
    setCart((c) =>
      c
        .map((i) => (i.dishId === dishId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  }
  function setNote(dishId: string, note: string) {
    setCart((c) => c.map((i) => (i.dishId === dishId ? { ...i, note } : i)));
  }

  function jumpTo(cat: Category) {
    setCategory(cat);
    sectionRefs.current[cat]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function placeOrder() {
    setFormError("");
    if (cart.length === 0) return;
    if (!name.trim() || !phone.trim()) {
      setFormError("Please add your name and phone number so we can reach you about your order.");
      return;
    }
    if (fulfilment === "delivery" && !address.trim()) {
      setFormError("Please add a delivery address.");
      return;
    }
    if (payment === "momo" && !momoNumber.trim()) {
      setFormError("Please add the Mobile Money number to pay from.");
      return;
    }
    setPlacing(true);
    // Demo payment: simulate a short processing step (no real payment is taken).
    setTimeout(() => {
      const order: Order = {
        id: nextOrderNumber(),
        customerName: name.trim(),
        phone: phone.trim(),
        items: cart,
        subtotal,
        deliveryFee,
        total,
        fulfilment,
        address: fulfilment === "delivery" ? address.trim() : undefined,
        area: fulfilment === "delivery" ? area : undefined,
        pickupTime: fulfilment === "pickup" ? pickupTime : undefined,
        payment,
        momoNumber: payment === "momo" ? momoNumber.trim() : undefined,
        status: 0,
        placedAt: new Date().toISOString(),
      };
      const orders = loadOrders();
      saveOrders([order, ...orders]);
      setPlacedOrder(order);
      setLiveOrder(order);
      setCart([]);
      try {
        localStorage.removeItem(CART_KEY);
      } catch {
        /* ignore */
      }
      setPlacing(false);
      setView("confirmation");
      window.scrollTo({ top: 0 });
    }, 900);
  }

  const displayOrder = liveOrder ?? placedOrder;

  /* ---------------- Confirmation ---------------- */
  if (view === "confirmation" && displayOrder) {
    return (
      <div>
        <div className="sample-banner">SAMPLE DEMO — Adwoa&apos;s Kitchen is not a real restaurant</div>
        <main className="wrap" style={{ paddingTop: 24 }}>
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <div style={{ fontSize: 52, lineHeight: 1 }}>✓</div>
            <h1 style={{ margin: "8px 0 4px" }}>Order confirmed</h1>
            <p className="muted" style={{ margin: 0 }}>
              {displayOrder.payment === "cash"
                ? "Pay cash when your food arrives."
                : displayOrder.payment === "momo"
                  ? `Paid with Mobile Money (${displayOrder.momoNumber}).`
                  : "Paid by card."}
            </p>
          </div>

          <div className="card" style={{ textAlign: "center" }}>
            <div className="muted" style={{ fontSize: 13 }}>Your order number</div>
            <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 1 }}>{displayOrder.id}</div>
            <div className="muted">
              {displayOrder.fulfilment === "delivery"
                ? `Delivering to ${displayOrder.address}, ${displayOrder.area} — about 45–60 minutes`
                : `Pickup at ${displayOrder.pickupTime} — Adwoa's Kitchen, Osu, Accra`}
            </div>
          </div>

          <div className="card">
            <h2 style={{ margin: "0 0 14px", fontSize: 18 }}>Order status — live</h2>
            <StatusTracker order={displayOrder} />
          </div>

          <div className="card">
            <h2 style={{ margin: "0 0 10px", fontSize: 18 }}>Your order</h2>
            {displayOrder.items.map((item) => {
              const dish = MENU.find((d) => d.id === item.dishId);
              if (!dish) return null;
              return (
                <div key={item.dishId} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}>
                  <div>
                    {item.qty} × {dish.name}
                    {item.note && <div className="muted" style={{ fontSize: 13 }}>Note: {item.note}</div>}
                  </div>
                  <div className="price">{ghs(dish.price * item.qty)}</div>
                </div>
              );
            })}
            <hr style={{ border: "none", borderTop: "1px solid var(--line)" }} />
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span className="muted">Delivery</span>
              <span>{displayOrder.deliveryFee === 0 ? "Free" : ghs(displayOrder.deliveryFee)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
              <strong>Total paid</strong>
              <strong className="price">{ghs(displayOrder.total)}</strong>
            </div>
          </div>

          <button
            className="btn"
            onClick={() => {
              setView("menu");
              setPlacedOrder(null);
              setLiveOrder(null);
              window.scrollTo({ top: 0 });
            }}
          >
            Back to menu
          </button>
          <p className="muted" style={{ textAlign: "center", marginTop: 14 }}>
            We will call {displayOrder.phone} if anything changes. Track this order anytime in My orders.
          </p>
        </main>
      </div>
    );
  }

  /* ---------------- Checkout ---------------- */
  if (view === "checkout") {
    return (
      <div>
        <div className="sample-banner">SAMPLE DEMO — Adwoa&apos;s Kitchen is not a real restaurant</div>
        <main className="wrap" style={{ paddingTop: 24 }}>
          <button className="btn-ghost" onClick={() => setView("menu")}>← Back to menu</button>
          <h1 style={{ margin: "18px 0 4px" }}>Checkout</h1>
          <p className="muted" style={{ marginTop: 0 }}>No account needed — just your name and phone.</p>

          <div className="card">
            <h2 style={{ margin: "0 0 12px", fontSize: 18 }}>Delivery or pickup?</h2>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="btn-ghost"
                style={{ flex: 1, borderColor: fulfilment === "delivery" ? "var(--accent)" : "var(--line)", background: fulfilment === "delivery" ? "#fff1e8" : "#fff" }}
                onClick={() => setFulfilment("delivery")}
              >
                Delivery · {ghs(DELIVERY_FEE)}
              </button>
              <button
                className="btn-ghost"
                style={{ flex: 1, borderColor: fulfilment === "pickup" ? "var(--accent)" : "var(--line)", background: fulfilment === "pickup" ? "#fff1e8" : "#fff" }}
                onClick={() => setFulfilment("pickup")}
              >
                Pickup · Free
              </button>
            </div>
            {fulfilment === "delivery" ? (
              <>
                <div className="field" style={{ marginTop: 14 }}>
                  <label htmlFor="address">Delivery address</label>
                  <input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House number, street, area" />
                </div>
                <div className="field">
                  <label htmlFor="area">Delivery area</label>
                  <select id="area" value={area} onChange={(e) => setArea(e.target.value)}>
                    {DELIVERY_AREAS.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                  <div className="muted" style={{ marginTop: 6 }}>We deliver across Osu, East Legon, Airport City, Labone, Cantonments, Dzorwulu and Kokomlemle.</div>
                </div>
              </>
            ) : (
              <div className="field" style={{ marginTop: 14 }}>
                <label htmlFor="pickupTime">Pickup time slot</label>
                <select id="pickupTime" value={pickupTime} onChange={(e) => setPickupTime(e.target.value)}>
                  {PICKUP_SLOTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <div className="muted" style={{ marginTop: 6 }}>Collect from Adwoa&apos;s Kitchen, Osu, Accra. Ready in about 25 minutes.</div>
              </div>
            )}
          </div>

          <div className="card">
            <h2 style={{ margin: "0 0 12px", fontSize: 18 }}>Your details</h2>
            <div className="field">
              <label htmlFor="name">Your name</label>
              <input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ama Serwaa" autoComplete="name" />
            </div>
            <div className="field">
              <label htmlFor="phone">Phone number</label>
              <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 024 000 0000" inputMode="tel" autoComplete="tel" />
            </div>
          </div>

          <div className="card">
            <h2 style={{ margin: "0 0 12px", fontSize: 18 }}>How do you want to pay?</h2>
            {(
              [
                { id: "momo", title: "Mobile Money", sub: "MTN MoMo, Vodafone Cash, AirtelTigo Money — pay now" },
                { id: "card", title: "Card", sub: "Visa or Mastercard — pay now" },
                { id: "cash", title: "Cash on delivery", sub: "Pay cash when your food arrives (delivery) or at pickup" },
              ] as const
            ).map((opt) => (
              <label
                key={opt.id}
                style={{
                  display: "flex", gap: 10, alignItems: "flex-start",
                  border: payment === opt.id ? "2px solid var(--accent)" : "1.5px solid var(--line)",
                  borderRadius: 12, padding: 12, marginBottom: 8, cursor: "pointer",
                  background: payment === opt.id ? "#fff1e8" : "#fff",
                }}
              >
                <input type="radio" name="payment" checked={payment === opt.id} onChange={() => setPayment(opt.id)} style={{ marginTop: 4 }} />
                <span>
                  <strong>{opt.title}</strong>
                  <span className="muted" style={{ display: "block", fontSize: 13 }}>{opt.sub}</span>
                </span>
              </label>
            ))}
            {payment === "momo" && (
              <div className="field" style={{ marginTop: 6 }}>
                <label htmlFor="momo">Mobile Money number</label>
                <input id="momo" value={momoNumber} onChange={(e) => setMomoNumber(e.target.value)} placeholder="e.g. 024 000 0000" inputMode="tel" />
                <div className="muted" style={{ marginTop: 6 }}>Demo only — no real payment is taken.</div>
              </div>
            )}
            {payment === "card" && <p className="muted">Demo only — no real payment is taken. Card details are not collected in this demo.</p>}
          </div>

          <div className="card">
            <h2 style={{ margin: "0 0 10px", fontSize: 18 }}>Order summary</h2>
            {cart.map((item) => {
              const dish = MENU.find((d) => d.id === item.dishId);
              if (!dish) return null;
              return (
                <div key={item.dishId} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0" }}>
                  <div>
                    {item.qty} × {dish.name}
                    {item.note && <div className="muted" style={{ fontSize: 13 }}>Note: {item.note}</div>}
                  </div>
                  <div>{ghs(dish.price * item.qty)}</div>
                </div>
              );
            })}
            <hr style={{ border: "none", borderTop: "1px solid var(--line)" }} />
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span className="muted">Subtotal</span><span>{ghs(subtotal)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
              <span className="muted">{fulfilment === "delivery" ? "Delivery" : "Pickup"}</span>
              <span>{deliveryFee === 0 ? "Free" : ghs(deliveryFee)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
              <strong>Total</strong><strong className="price">{ghs(total)}</strong>
            </div>
            <p className="muted" style={{ marginBottom: 0 }}>
              Estimated time: {fulfilment === "delivery" ? "45–60 minutes" : "about 25 minutes"}.
            </p>
          </div>

          {formError && (
            <div className="card" style={{ borderColor: "#c0392b", background: "#fdecea" }}>{formError}</div>
          )}
          <button className="btn" onClick={placeOrder} disabled={placing || cart.length === 0}>
            {placing ? "Placing your order…" : `Confirm order · ${ghs(total)}`}
          </button>
          <p className="muted" style={{ textAlign: "center" }}>Demo checkout — no real payment is taken and no food is actually ordered.</p>
        </main>
      </div>
    );
  }

  /* ---------------- Menu ---------------- */
  return (
    <div>
      <div className="sample-banner">SAMPLE DEMO — Adwoa&apos;s Kitchen is not a real restaurant</div>

      {/* Hero */}
      <header
        style={{
          background: "linear-gradient(135deg,#e96832 0%,#f2a35e 55%,#f6c177 100%)",
          color: "#fff",
          padding: "36px 16px 28px",
        }}
      >
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", opacity: 0.9 }}>
            Ghanaian + Continental · Osu, Accra
          </div>
          <h1 style={{ fontSize: 40, margin: "10px 0 8px", lineHeight: 1.1 }}>Adwoa&apos;s Kitchen</h1>
          <p style={{ margin: "0 0 18px", fontSize: 17, opacity: 0.95 }}>
            Jollof, banku &amp; tilapia, grills and fresh juices — order online, pay with Mobile Money, and track your food live.
          </p>
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <button
              className="btn-ghost"
              style={{ flex: 1, borderColor: fulfilment === "delivery" ? "#fff" : "rgba(255,255,255,0.6)", background: fulfilment === "delivery" ? "#fff" : "transparent", color: fulfilment === "delivery" ? "#2b2118" : "#fff" }}
              onClick={() => setFulfilment("delivery")}
            >
              Delivery
            </button>
            <button
              className="btn-ghost"
              style={{ flex: 1, borderColor: fulfilment === "pickup" ? "#fff" : "rgba(255,255,255,0.6)", background: fulfilment === "pickup" ? "#fff" : "transparent", color: fulfilment === "pickup" ? "#2b2118" : "#fff" }}
              onClick={() => setFulfilment("pickup")}
            >
              Pickup
            </button>
          </div>
          <button
            className="btn"
            style={{ background: "#2b2118" }}
            onClick={() => jumpTo("Breakfast")}
          >
            Order online
          </button>
          <p style={{ fontSize: 13, margin: "10px 0 0", opacity: 0.9 }}>
            Open today 8:00 – 21:00 · Delivery 45–60 min · Pickup about 25 min
          </p>
        </div>
      </header>

      {/* Sticky category tabs */}
      <div
        style={{
          position: "sticky", top: 0, zIndex: 20,
          background: "var(--cream)", padding: "10px 0",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 16px", display: "flex", gap: 8, overflowX: "auto" }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => jumpTo(cat)}
              style={{
                flexShrink: 0,
                padding: "9px 16px",
                borderRadius: 999,
                border: category === cat ? "none" : "1.5px solid var(--line)",
                background: category === cat ? "var(--accent)" : "#fff",
                color: category === cat ? "#fff" : "var(--ink)",
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <main className="wrap" style={{ paddingTop: 20 }}>
        {CATEGORIES.map((cat) => {
          const dishes = visibleMenu.filter((d) => d.category === cat);
          if (dishes.length === 0) return null;
          return (
            <section
              key={cat}
              ref={(el) => {
                sectionRefs.current[cat] = el;
              }}
              style={{ scrollMarginTop: 70, marginBottom: 8 }}
            >
              <h2 style={{ fontSize: 22, margin: "18px 0 12px" }}>{cat}</h2>
              {dishes.map((dish) => {
                const qty = qtyOf(dish.id);
                return (
                  <article key={dish.id} className="card" style={{ padding: 0, overflow: "hidden" }}>
                    <div className="dish-tile" style={{ background: dish.gradient }}>
                      {dish.tag && <span className="tag">{dish.tag}</span>}
                      <span className="dish-initial">{dish.name.charAt(0)}</span>
                    </div>
                    <div style={{ padding: 14 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                        <h3 style={{ margin: 0, fontSize: 17 }}>{dish.name}</h3>
                        <span className="price" style={{ whiteSpace: "nowrap" }}>{ghs(dish.price)}</span>
                      </div>
                      <p className="muted" style={{ margin: "6px 0 12px" }}>{dish.desc}</p>
                      {qty === 0 ? (
                        <button className="btn" onClick={() => addDish(dish)}>+ Add</button>
                      ) : (
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                            <button className="btn-ghost" style={{ width: 44, padding: "8px 0", fontSize: 18 }} onClick={() => changeQty(dish.id, -1)} aria-label="Remove one">−</button>
                            <strong style={{ fontSize: 18, minWidth: 24, textAlign: "center" }}>{qty}</strong>
                            <button className="btn-ghost" style={{ width: 44, padding: "8px 0", fontSize: 18 }} onClick={() => changeQty(dish.id, 1)} aria-label="Add one">+</button>
                            <span className="price" style={{ marginLeft: "auto" }}>{ghs(dish.price * qty)}</span>
                          </div>
                          {showNoteFor === dish.id ? (
                            <input
                              value={noteOf(dish.id)}
                              onChange={(e) => setNote(dish.id, e.target.value)}
                              placeholder='Note, e.g. "no pepper", "extra plantain"'
                              style={{ width: "100%", padding: 10, border: "1.5px solid var(--line)", borderRadius: 10, background: "#fff" }}
                              autoFocus
                            />
                          ) : (
                            <button
                              className="btn-ghost btn-small"
                              onClick={() => setShowNoteFor(dish.id)}
                            >
                              {noteOf(dish.id) ? `Note: ${noteOf(dish.id)} — edit` : "+ Add a note (e.g. no pepper)"}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </section>
          );
        })}

        {soldOutDishes.length > 0 && (
          <section>
            <h2 style={{ fontSize: 18, margin: "24px 0 10px" }}>Sold out today</h2>
            <p className="muted">These dishes are sold out and cannot be ordered right now.</p>
            {soldOutDishes.map((dish) => (
              <div key={dish.id} className="card" style={{ opacity: 0.6 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ textDecoration: "line-through" }}>{dish.name}</span>
                  <span className="price" style={{ textDecoration: "line-through" }}>{ghs(dish.price)}</span>
                </div>
                <span className="muted" style={{ fontSize: 13 }}>Sold out</span>
              </div>
            ))}
          </section>
        )}

        <footer style={{ marginTop: 36, textAlign: "center" }}>
          <p className="muted">Adwoa&apos;s Kitchen — SAMPLE demo restaurant, Osu, Accra.</p>
          <p className="muted">Open Mon–Sun, 8:00 – 21:00 · Delivery across Osu, East Legon, Airport City, Labone, Cantonments, Dzorwulu &amp; Kokomlemle.</p>
          <p className="muted" style={{ fontSize: 12 }}>Demo only: no real food is ordered and no real payment is taken.</p>
        </footer>
      </main>

      {/* Fixed cart bar */}
      {cartCount > 0 && (
        <div
          style={{
            position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 30,
            background: "#fff", borderTop: "1px solid var(--line)",
            boxShadow: "0 -4px 16px rgba(0,0,0,0.08)",
            padding: "12px 16px calc(12px + env(safe-area-inset-bottom))",
          }}
        >
          <div style={{ maxWidth: 720, margin: "0 auto", display: "flex", alignItems: "center", gap: 12 }}>
            <div>
              <div style={{ fontWeight: 800 }}>{cartCount} item{cartCount > 1 ? "s" : ""}</div>
              <div className="price">{ghs(total)}</div>
            </div>
            <button className="btn" style={{ flex: 1 }} onClick={() => { setView("checkout"); window.scrollTo({ top: 0 }); }}>
              View order · {fulfilment === "delivery" ? "Delivery" : "Pickup"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
