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
import { LogoLockup, LogoMark } from "@/components/Logo";

type View = "menu" | "checkout" | "confirmation";

const HERO_PHOTO =
  "https://images.pexels.com/photos/13994299/pexels-photo-13994299.jpeg?auto=compress&cs=tinysrgb&w=1600";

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
  const modalRef = useRef<HTMLDivElement | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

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

  /* Modal behaviour: lock body scroll, focus the panel, Esc closes checkout,
     Tab cycles inside the panel. */
  useEffect(() => {
    if (view === "menu") return;
    lastFocusRef.current = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    modalRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && view === "checkout") setView("menu");
      if (e.key !== "Tab" || !modalRef.current) return;
      const focusable = Array.from(
        modalRef.current.querySelectorAll<HTMLElement>(
          "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"
        )
      ).filter((el) => !el.hasAttribute("disabled"));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      lastFocusRef.current?.focus();
    };
  }, [view]);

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
    }, 900);
  }

  function closeModal() {
    setView("menu");
  }

  function closeConfirmation() {
    setView("menu");
    setPlacedOrder(null);
    setLiveOrder(null);
    window.scrollTo({ top: 0 });
  }

  const displayOrder = liveOrder ?? placedOrder;

  return (
    <div>
      <a className="skip-link" href="#menu">Skip to menu</a>
      <div className="sample-banner">SAMPLE DEMO — Adwoa&apos;s Kitchen is not a real restaurant</div>

      {/* Header: logo mark + short wordmark only */}
      <header className="site-header">
        <div className="site-header-inner">
          <a href="/" aria-label="Adwoa's Kitchen — home" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
            <LogoLockup />
          </a>
          <span className="header-spacer" />
          <a className="header-link" href="/customer">My orders</a>
          {cartCount > 0 && (
            <button className="btn-ghost btn-small" onClick={() => setView("checkout")} aria-label={`View order, ${cartCount} items, ${ghs(total)}`}>
              My order · {ghs(total)}
            </button>
          )}
        </div>
      </header>

      {/* Hero: real photo, benefit headline */}
      <section className="hero" aria-labelledby="hero-heading">
        <img className="hero-photo" src={HERO_PHOTO} alt="" />
        <div className="hero-overlay" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-eyebrow">Home-style Ghanaian + Continental · Osu, Accra</div>
          <h1 id="hero-heading">Fresh from our kitchen, made for sharing.</h1>
          <p>
            Smoky jollof, banku &amp; tilapia, grills and fresh juices — cooked to
            order, delivered hot, and made for sharing. Pay with Mobile Money and
            track your food live.
          </p>
          <div className="hero-toggle" role="group" aria-label="Delivery or pickup">
            <button type="button" aria-pressed={fulfilment === "delivery"} onClick={() => setFulfilment("delivery")}>
              Delivery · {ghs(DELIVERY_FEE)}
            </button>
            <button type="button" aria-pressed={fulfilment === "pickup"} onClick={() => setFulfilment("pickup")}>
              Pickup · Free
            </button>
          </div>
          <button className="btn btn-dark" style={{ maxWidth: 260 }} onClick={() => jumpTo("Breakfast")}>
            See what&apos;s cooking
          </button>
          <p className="hero-meta">
            Adwoa&apos;s Kitchen — open today 8:00 – 21:00 · Delivery 45–60 min · Pickup about 25 min
          </p>
        </div>
      </section>

      {/* Sticky category tabs */}
      <div className="sticky-tabs">
        <div className="tabs-inner" role="group" aria-label="Menu categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className="tab-pill"
              aria-pressed={category === cat}
              onClick={() => jumpTo(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <main className="menu-wrap" id="menu" style={{ paddingTop: 20 }}>
        {CATEGORIES.map((cat) => {
          const dishes = visibleMenu.filter((d) => d.category === cat);
          if (dishes.length === 0) return null;
          return (
            <section
              key={cat}
              ref={(el) => {
                sectionRefs.current[cat] = el;
              }}
              style={{ scrollMarginTop: 130, marginBottom: 8 }}
              aria-labelledby={`cat-${cat}`}
            >
              <h2 id={`cat-${cat}`} style={{ fontSize: 26, margin: "18px 0 14px" }}>{cat}</h2>
              <div className="dish-grid">
                {dishes.map((dish, idx) => {
                  const qty = qtyOf(dish.id);
                  return (
                    <article
                      key={dish.id}
                      className="dish-card"
                      style={{ "--d": `${Math.min(idx, 8) * 60}ms` } as React.CSSProperties}
                    >
                      <div className="dish-photo" style={{ background: dish.gradient }}>
                        <img src={dish.photo} alt={dish.name} loading="lazy" width={800} height={600} />
                        {dish.tag && <span className="tag">{dish.tag}</span>}
                      </div>
                      <div className="dish-body">
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                          <h3>{dish.name}</h3>
                          <span className="price" style={{ whiteSpace: "nowrap" }}>{ghs(dish.price)}</span>
                        </div>
                        <p className="muted dish-desc">{dish.desc}</p>
                        <div className="dish-actions">
                          {qty === 0 ? (
                            <button className="btn" onClick={() => addDish(dish)} aria-label={`Add ${dish.name} to order`}>
                              + Add to my order
                            </button>
                          ) : (
                            <div>
                              <div className="qty-row">
                                <button className="btn-ghost qty-btn" onClick={() => changeQty(dish.id, -1)} aria-label={`Remove one ${dish.name}`}>−</button>
                                <strong className="qty-count" aria-live="polite" aria-label={`${qty} in order`}>{qty}</strong>
                                <button className="btn-ghost qty-btn" onClick={() => changeQty(dish.id, 1)} aria-label={`Add one more ${dish.name}`}>+</button>
                                <span className="price" style={{ marginLeft: "auto" }}>{ghs(dish.price * qty)}</span>
                              </div>
                              {showNoteFor === dish.id ? (
                                <label style={{ display: "block" }}>
                                  <span className="muted" style={{ fontSize: 13 }}>Note for the kitchen</span>
                                  <input
                                    value={noteOf(dish.id)}
                                    onChange={(e) => setNote(dish.id, e.target.value)}
                                    placeholder='e.g. "no pepper", "extra plantain"'
                                    style={{ width: "100%", padding: 10, border: "1.5px solid var(--line)", borderRadius: 10, background: "#fff", marginTop: 4 }}
                                    autoFocus
                                  />
                                </label>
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
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}

        {soldOutDishes.length > 0 && (
          <section aria-labelledby="soldout-heading">
            <h2 id="soldout-heading" style={{ fontSize: 20, margin: "24px 0 10px" }}>Sold out today</h2>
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

      </main>

      {/* Brand footer — deep-green band, dark logo variant, warm sign-off */}
      <footer className="brand-footer">
        <div className="brand-stripe" aria-hidden="true" />
        <div className="brand-footer-inner">
          <LogoLockup variant="dark" size={48} />
          <p className="brand-footer-tagline">Cooked fresh in Osu, made for sharing.</p>
          <p>Open Mon–Sun, 8:00 – 21:00 · Delivery across Osu, East Legon, Airport City, Labone, Cantonments, Dzorwulu &amp; Kokomlemle.</p>
          <p className="brand-footer-note">Adwoa&apos;s Kitchen — SAMPLE demo restaurant. Demo only: no real food is ordered and no real payment is taken.</p>
        </div>
      </footer>

      {/* Fixed cart bar */}
      {cartCount > 0 && view === "menu" && (
        <div className="cart-bar">
          <div className="cart-bar-inner">
            <div>
              <div style={{ fontWeight: 800 }}>
                <span key={cartCount} className="cart-count">{cartCount} item{cartCount > 1 ? "s" : ""}</span>
              </div>
              <div className="price">{ghs(total)}</div>
            </div>
            <button className="btn" style={{ flex: 1 }} onClick={() => setView("checkout")}>
              See my order · {fulfilment === "delivery" ? "Delivery" : "Pickup"}
            </button>
          </div>
        </div>
      )}

      {/* ---------------- Checkout modal (popup, never a page) ---------------- */}
      {view === "checkout" && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-heading"
            ref={modalRef}
            tabIndex={-1}
          >
            <div className="modal-stripe" aria-hidden="true" />
            <div className="modal-head">
              <div>
                <div className="modal-steps">CHECKOUT</div>
                <h2 id="checkout-heading">Your order</h2>
                <p className="muted" style={{ margin: "4px 0 0" }}>No account needed — just tell us who it&apos;s for and where it&apos;s going.</p>
              </div>
              <LogoMark size={44} />
              <button type="button" className="modal-close" onClick={closeModal} aria-label="Close checkout">×</button>
            </div>

            <div className="card" style={{ marginTop: 16 }}>
              <h3 style={{ margin: "0 0 12px", fontSize: 18, fontFamily: "var(--font-body)" }}>Delivery or pickup?</h3>
              <div style={{ display: "flex", gap: 8 }} role="group" aria-label="Delivery or pickup">
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ flex: 1, borderColor: fulfilment === "delivery" ? "var(--accent-strong)" : "var(--line)", background: fulfilment === "delivery" ? "var(--accent-soft)" : "#fff" }}
                  aria-pressed={fulfilment === "delivery"}
                  onClick={() => setFulfilment("delivery")}
                >
                  Delivery · {ghs(DELIVERY_FEE)}
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ flex: 1, borderColor: fulfilment === "pickup" ? "var(--accent-strong)" : "var(--line)", background: fulfilment === "pickup" ? "var(--accent-soft)" : "#fff" }}
                  aria-pressed={fulfilment === "pickup"}
                  onClick={() => setFulfilment("pickup")}
                >
                  Pickup · Free
                </button>
              </div>
              {fulfilment === "delivery" ? (
                <>
                  <div className="field" style={{ marginTop: 14 }}>
                    <label htmlFor="address">Delivery address</label>
                    <input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House number, street, area" autoComplete="street-address" />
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
              <h3 style={{ margin: "0 0 12px", fontSize: 18, fontFamily: "var(--font-body)" }}>Your details</h3>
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
              <h3 style={{ margin: "0 0 12px", fontSize: 18, fontFamily: "var(--font-body)" }}>How do you want to pay?</h3>
              {(
                [
                  { id: "momo", title: "Mobile Money", sub: "MTN MoMo, Vodafone Cash, AirtelTigo Money — pay now" },
                  { id: "card", title: "Card", sub: "Visa or Mastercard — pay now" },
                  { id: "cash", title: "Cash on delivery", sub: "Pay cash when your food arrives (delivery) or at pickup" },
                ] as const
              ).map((opt) => (
                <label
                  key={opt.id}
                  className="pay-option"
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
              <h3 style={{ margin: "0 0 10px", fontSize: 18, fontFamily: "var(--font-body)" }}>Order summary</h3>
              {cart.map((item) => {
                const dish = MENU.find((d) => d.id === item.dishId);
                if (!dish) return null;
                return (
                  <div key={item.dishId} className="summary-row">
                    <div>
                      {item.qty} × {dish.name}
                      {item.note && <div className="muted" style={{ fontSize: 13 }}>Note: {item.note}</div>}
                    </div>
                    <div>{ghs(dish.price * item.qty)}</div>
                  </div>
                );
              })}
              <hr style={{ border: "none", borderTop: "1px solid var(--line)" }} />
              <div className="summary-row"><span className="muted">Subtotal</span><span>{ghs(subtotal)}</span></div>
              <div className="summary-row">
                <span className="muted">{fulfilment === "delivery" ? "Delivery" : "Pickup"}</span>
                <span>{deliveryFee === 0 ? "Free" : ghs(deliveryFee)}</span>
              </div>
              <div className="summary-row" style={{ marginTop: 4 }}>
                <strong>Total</strong><strong className="price">{ghs(total)}</strong>
              </div>
              <p className="muted" style={{ marginBottom: 0 }}>
                Estimated time: {fulfilment === "delivery" ? "45–60 minutes" : "about 25 minutes"}.
              </p>
            </div>

            {formError && (
              <div className="card" role="alert" style={{ borderColor: "var(--danger)", background: "var(--danger-soft)" }}>{formError}</div>
            )}
            <button className="btn" onClick={placeOrder} disabled={placing || cart.length === 0}>
              {placing ? "Placing your order…" : `Place my order · ${ghs(total)}`}
            </button>
            <p className="muted" style={{ textAlign: "center" }}>Demo checkout — no real payment is taken and no food is actually ordered.</p>
          </div>
        </div>
      )}

      {/* ---------------- Confirmation modal ---------------- */}
      {view === "confirmation" && displayOrder && (
        <div className="modal-backdrop">
          <div
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-heading"
            ref={modalRef}
            tabIndex={-1}
          >
            <div className="modal-stripe" aria-hidden="true" />
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <LogoMark size={48} />
              <div className="confirm-check" aria-hidden="true">✓</div>
              <h2 id="confirm-heading" style={{ margin: "8px 0 4px" }}>It&apos;s cooking — thank you!</h2>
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
              <h3 style={{ margin: "0 0 14px", fontSize: 18, fontFamily: "var(--font-body)" }}>Order status — live</h3>
              <StatusTracker order={displayOrder} />
            </div>

            <div className="card">
              <h3 style={{ margin: "0 0 10px", fontSize: 18, fontFamily: "var(--font-body)" }}>Your order</h3>
              {displayOrder.items.map((item) => {
                const dish = MENU.find((d) => d.id === item.dishId);
                if (!dish) return null;
                return (
                  <div key={item.dishId} className="summary-row">
                    <div>
                      {item.qty} × {dish.name}
                      {item.note && <div className="muted" style={{ fontSize: 13 }}>Note: {item.note}</div>}
                    </div>
                    <div className="price">{ghs(dish.price * item.qty)}</div>
                  </div>
                );
              })}
              <hr style={{ border: "none", borderTop: "1px solid var(--line)" }} />
              <div className="summary-row">
                <span className="muted">Delivery</span>
                <span>{displayOrder.deliveryFee === 0 ? "Free" : ghs(displayOrder.deliveryFee)}</span>
              </div>
              <div className="summary-row" style={{ marginTop: 6 }}>
                <strong>Total paid</strong>
                <strong className="price">{ghs(displayOrder.total)}</strong>
              </div>
            </div>

            <button className="btn" onClick={closeConfirmation}>Back to the menu</button>
            <p className="muted" style={{ textAlign: "center", marginTop: 14 }}>
              We will call {displayOrder.phone} if anything changes.{" "}
              <a href="/customer">Track this order anytime in My orders.</a>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
