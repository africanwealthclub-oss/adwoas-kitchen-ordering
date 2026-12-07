"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CART_KEY,
  CATEGORIES,
  DELIVERY_AREAS,
  DELIVERY_FEE,
  LARGE_UPCHARGE,
  MENU,
  MIN_ORDER,
  PICKUP_SLOTS,
  dishById,
  extrasFor,
  ghs,
  itemDetail,
  itemUnitPrice,
  loadOrders,
  loadSoldOut,
  nextOrderNumber,
  saveOrders,
  sizeAvailable,
  unitPriceFor,
  type CartItem,
  type Category,
  type Dish,
  type Order,
  type Size,
} from "@/lib/data";
import StatusTracker from "@/components/StatusTracker";
import { LogoLockup, LogoMark } from "@/components/Logo";

type View = "menu" | "customise" | "cart" | "checkout" | "confirmation";

const HERO_PHOTO =
  "https://images.pexels.com/photos/13994299/pexels-photo-13994299.jpeg?auto=compress&cs=tinysrgb&w=1600";
const STORY_PHOTO =
  "https://images.pexels.com/photos/17952748/pexels-photo-17952748.jpeg?auto=compress&cs=tinysrgb&w=1200";
const CATERING_PHOTO =
  "https://images.pexels.com/photos/28736727/pexels-photo-28736727.jpeg?auto=compress&cs=tinysrgb&w=1200";

const SPECIALS = MENU.filter((d) => d.tag);

function cartKey(dishId: string, size?: Size, extras?: string[]): string {
  return [dishId, size ?? "Regular", ...(extras ?? []).slice().sort()].join("|");
}

export default function Home() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [soldOut, setSoldOut] = useState<string[]>([]);
  const [category, setCategory] = useState<"All" | Category>("All");
  const [fulfilment, setFulfilment] = useState<"delivery" | "pickup">("delivery");
  const [view, setView] = useState<View>("menu");
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [liveOrder, setLiveOrder] = useState<Order | null>(null);

  // Customise modal state
  const [customDish, setCustomDish] = useState<Dish | null>(null);
  const [customSize, setCustomSize] = useState<Size>("Regular");
  const [customExtras, setCustomExtras] = useState<string[]>([]);
  const [customQty, setCustomQty] = useState(1);
  const [customNote, setCustomNote] = useState("");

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

  // Newsletter + catering (demo forms, stored locally only)
  const [newsEmail, setNewsEmail] = useState("");
  const [newsDone, setNewsDone] = useState(false);
  const [catName, setCatName] = useState("");
  const [catPhone, setCatPhone] = useState("");
  const [catGuests, setCatGuests] = useState("20");
  const [catDate, setCatDate] = useState("");
  const [catDone, setCatDone] = useState(false);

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

  /* Overlay behaviour: lock body scroll, focus the panel, Esc closes,
     Tab cycles inside the panel. Applies to customise, cart, checkout,
     confirmation. */
  useEffect(() => {
    if (view === "menu") return;
    lastFocusRef.current = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    modalRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (view === "checkout") setView("cart");
        else if (view === "confirmation") closeConfirmation();
        else setView("menu");
      }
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
  const shownDishes = useMemo(
    () => (category === "All" ? visibleMenu : visibleMenu.filter((d) => d.category === category)),
    [visibleMenu, category]
  );

  const cartCount = cart.reduce((n, i) => n + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => sum + itemUnitPrice(i) * i.qty, 0);
  const deliveryFee = fulfilment === "delivery" && cart.length > 0 ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  function openCustomise(dish: Dish) {
    setCustomDish(dish);
    setCustomSize("Regular");
    setCustomExtras([]);
    setCustomQty(1);
    setCustomNote("");
    setView("customise");
  }

  function addCustomised() {
    if (!customDish) return;
    const key = cartKey(customDish.id, customSize, customExtras);
    const unit = unitPriceFor(customDish, customSize, customExtras);
    setCart((c) => {
      const existing = c.find((i) => (i.key ?? cartKey(i.dishId, i.size, i.extras)) === key);
      if (existing) {
        return c.map((i) =>
          (i.key ?? cartKey(i.dishId, i.size, i.extras)) === key
            ? { ...i, qty: i.qty + customQty }
            : i
        );
      }
      return [
        ...c,
        {
          dishId: customDish.id,
          qty: customQty,
          note: customNote.trim(),
          key,
          size: customSize,
          extras: customExtras,
          unitPrice: unit,
        },
      ];
    });
    setView("cart");
  }

  function changeQty(key: string, delta: number) {
    setCart((c) =>
      c
        .map((i) =>
          (i.key ?? cartKey(i.dishId, i.size, i.extras)) === key ? { ...i, qty: i.qty + delta } : i
        )
        .filter((i) => i.qty > 0)
    );
  }

  function removeLine(key: string) {
    setCart((c) => c.filter((i) => (i.key ?? cartKey(i.dishId, i.size, i.extras)) !== key));
  }

  function scrollToId(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function placeOrder() {
    setFormError("");
    if (cart.length === 0) return;
    if (subtotal < MIN_ORDER) {
      setFormError(
        `Minimum order is ${ghs(MIN_ORDER)}. Add ${ghs(MIN_ORDER - subtotal)} more to your order.`
      );
      return;
    }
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

  function closeConfirmation() {
    setView("menu");
    setPlacedOrder(null);
    setLiveOrder(null);
    window.scrollTo({ top: 0 });
  }

  const displayOrder = liveOrder ?? placedOrder;
  const customUnit = customDish ? unitPriceFor(customDish, customSize, customExtras) : 0;

  return (
    <div>
      <a className="skip-link" href="#menu">Skip to menu</a>
      <div className="sample-banner">SAMPLE DEMO — Adwoa&apos;s Kitchen is not a real restaurant</div>

      {/* Slim top bar */}
      <div className="topbar">
        <div className="topbar-inner">
          <span>Open today 8:00 – 21:00</span>
          <span className="topbar-sep" aria-hidden="true">·</span>
          <span>Osu, Accra</span>
          <span className="topbar-sep" aria-hidden="true">·</span>
          <span>Delivery 45–60 min</span>
          <span className="topbar-right">Minimum order {ghs(MIN_ORDER)}</span>
        </div>
      </div>

      {/* Sticky header: logo mark + short wordmark only */}
      <header className="site-header">
        <div className="site-header-inner">
          <a href="/" aria-label="Adwoa's Kitchen — home" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
            <LogoLockup />
          </a>
          <nav className="main-nav" aria-label="Main">
            <a href="#menu">Menu</a>
            <a href="#about">About</a>
            <a href="#locations">Locations</a>
            <a href="#catering">Catering</a>
            <a href="#contact">Contact</a>
          </nav>
          <span className="header-spacer" />
          <a className="header-link" href="/customer">My orders</a>
          <button
            className="bag-btn"
            onClick={() => setView("cart")}
            aria-label={cartCount > 0 ? `View your order, ${cartCount} items, ${ghs(total)}` : "Your order is empty"}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 7h12l1 13H5L6 7z" /><path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
            <span aria-hidden="true">Bag</span>
            {cartCount > 0 && <span className="bag-count">{cartCount}</span>}
          </button>
          <button className="btn btn-small" style={{ width: "auto" }} onClick={() => scrollToId("menu")}>
            Order Now
          </button>
        </div>
      </header>

      {/* Hero: full-bleed real food photo + overlapping order card */}
      <section className="hero2" aria-labelledby="hero-heading">
        <img className="hero-photo" src={HERO_PHOTO} alt="A table of Ghanaian dishes at Adwoa's Kitchen" />
        <div className="hero-overlay" aria-hidden="true" />
        <div className="hero2-inner">
          <p className="hero-eyebrow">Home-style Ghanaian + Continental · Osu, Accra</p>
          <h1 id="hero-heading">Dinner that tastes like home.</h1>
          <p className="hero2-sub">
            Smoky jollof, banku &amp; tilapia, grills and fresh juices — cooked to
            order, delivered hot, and made for sharing.
          </p>
        </div>
        <div className="hero-card" role="group" aria-label="Choose delivery or pickup">
          <div className="hero-card-toggle" role="group" aria-label="Delivery or pickup">
            <button type="button" aria-pressed={fulfilment === "delivery"} onClick={() => setFulfilment("delivery")}>
              Delivery · {ghs(DELIVERY_FEE)}
            </button>
            <button type="button" aria-pressed={fulfilment === "pickup"} onClick={() => setFulfilment("pickup")}>
              Pickup · Free
            </button>
          </div>
          {fulfilment === "delivery" ? (
            <label className="hero-card-field">
              <span>Deliver to</span>
              <select value={area} onChange={(e) => setArea(e.target.value)} aria-label="Delivery area">
                {DELIVERY_AREAS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </label>
          ) : (
            <p className="hero-card-note">Pickup from our Osu kitchen — ready in about 25 minutes.</p>
          )}
          <button className="btn" onClick={() => scrollToId("menu")}>See what&apos;s cooking</button>
          <p className="hero-card-meta">
            {fulfilment === "delivery"
              ? `Delivery 45–60 min · ${ghs(DELIVERY_FEE)} fee · Min order ${ghs(MIN_ORDER)}`
              : "Pickup about 25 min · No fee · Min order " + ghs(MIN_ORDER)}
          </p>
        </div>
      </section>

      {/* How it works / order-type strip */}
      <section className="how-strip" aria-label="How ordering works">
        <div className="how-inner">
          <div className="how-step"><span className="how-num" aria-hidden="true">1</span><div><strong>Pick your dishes</strong><span>Real photos, real prices, allergen notes on every dish.</span></div></div>
          <div className="how-step"><span className="how-num" aria-hidden="true">2</span><div><strong>Pay with MoMo or card</strong><span>Mobile Money, Visa, Mastercard — or cash on delivery.</span></div></div>
          <div className="how-step"><span className="how-num" aria-hidden="true">3</span><div><strong>Track it live</strong><span>Received → Preparing → On its way → Delivered.</span></div></div>
        </div>
      </section>

      <main id="menu" className="menu-wrap2">
        {/* Chef's Specials — horizontal scroller */}
        <section aria-labelledby="specials-heading">
          <div className="section-head">
            <div>
              <p className="section-eyebrow">Most ordered this week</p>
              <h2 id="specials-heading">Chef&apos;s Specials</h2>
            </div>
            <button className="btn-ghost btn-small" onClick={() => setCategory("All")}>See the full menu ↓</button>
          </div>
          <div className="specials-row">
            {SPECIALS.filter((d) => !soldOut.includes(d.id)).map((dish) => (
              <article key={dish.id} className="special-card">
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
                  <button className="btn" onClick={() => openCustomise(dish)} aria-label={`Add ${dish.name} to order`}>
                    + Add to my order
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Menu — category pills + grid */}
        <section aria-labelledby="menu-heading" style={{ marginTop: 40 }}>
          <div className="section-head">
            <div>
              <p className="section-eyebrow">Cooked to order</p>
              <h2 id="menu-heading">The menu</h2>
            </div>
            <p className="muted" style={{ margin: 0 }}>{shownDishes.length} dishes · Prices in GH₵</p>
          </div>
          <div className="tabs-row" role="group" aria-label="Menu categories">
            {(["All", ...CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                className="tab-pill"
                aria-pressed={category === cat}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="dish-grid">
            {shownDishes.map((dish, idx) => (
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
                  {dish.notes && <p className="dish-notes">{dish.notes}</p>}
                  <div className="dish-actions">
                    <button className="btn" onClick={() => openCustomise(dish)} aria-label={`Add ${dish.name} to order`}>
                      + Add to my order
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {shownDishes.length === 0 && (
            <p className="muted">Nothing on the menu in this category right now — check back soon.</p>
          )}
          {soldOutDishes.length > 0 && (
            <section aria-labelledby="soldout-heading" style={{ marginTop: 28 }}>
              <h2 id="soldout-heading" style={{ fontSize: 20, margin: "0 0 10px" }}>Sold out today</h2>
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
        </section>

        {/* Promo banners */}
        <section className="promo-grid" aria-label="Offers">
          <article className="promo-card promo-feast">
            <p className="section-eyebrow" style={{ color: "#ffd9c2" }}>Limited time · feeds two</p>
            <h2>Family Feast — {ghs(150)}</h2>
            <p>Mixed Grill Platter: tilapia, chicken and kebab with yam chips. One platter, plenty to share.</p>
            <button className="btn btn-dark" style={{ maxWidth: 260 }} onClick={() => { const d = dishById("g4"); if (d) openCustomise(d); }}>
              Add the Feast · {ghs(150)}
            </button>
          </article>
          <article className="promo-card promo-loyalty">
            <p className="section-eyebrow" style={{ color: "#8A6414" }}>Adwoa&apos;s Circle · Loyalty</p>
            <h2>Order 5 times, get a free Sobolo.</h2>
            <p>Every order counts. Your 6th order comes with a chilled Fresh Sobolo on us — no card, no app, just order.</p>
            <button className="btn-ghost" onClick={() => scrollToId("menu")}>Start your first order →</button>
          </article>
        </section>

        {/* Catering */}
        <section id="catering" className="catering" aria-labelledby="catering-heading">
          <div className="catering-photo">
            <img src={CATERING_PHOTO} alt="A sharing platter of grilled food for a group" loading="lazy" width={1200} height={900} />
          </div>
          <div className="catering-body">
            <p className="section-eyebrow">Catering &amp; group orders</p>
            <h2 id="catering-heading">Feed a group.</h2>
            <p>Office lunch, family gathering, small party — we cook the same home-style food in big quantities, delivered hot and on time.</p>
            <ul className="catering-list">
              <li><strong>Office lunch</strong> — from {ghs(45)} per person, Mon–Fri</li>
              <li><strong>Family feast</strong> — Mixed Grill Platter {ghs(150)}, serves two generously</li>
              <li><strong>Party platters</strong> — tell us the headcount, we plan the food</li>
            </ul>
            {catDone ? (
              <p className="card" role="status" style={{ background: "var(--green-soft)" }}>
                Thank you, {catName.trim() || "friend"} — we have your catering request for {catGuests} guests
                {catDate ? ` on ${catDate}` : ""}. We will call {catPhone.trim() || "you"} to confirm. (Demo — nothing was sent.)
              </p>
            ) : (
              <form
                className="catering-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (catName.trim() && catPhone.trim()) setCatDone(true);
                }}
              >
                <div className="field">
                  <label htmlFor="cat-name">Your name</label>
                  <input id="cat-name" value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="e.g. Ama Serwaa" required />
                </div>
                <div className="field">
                  <label htmlFor="cat-phone">Phone number</label>
                  <input id="cat-phone" value={catPhone} onChange={(e) => setCatPhone(e.target.value)} placeholder="e.g. 024 000 0000" inputMode="tel" required />
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                  <div className="field" style={{ flex: 1 }}>
                    <label htmlFor="cat-guests">Guests</label>
                    <input id="cat-guests" value={catGuests} onChange={(e) => setCatGuests(e.target.value)} inputMode="numeric" />
                  </div>
                  <div className="field" style={{ flex: 1 }}>
                    <label htmlFor="cat-date">Date</label>
                    <input id="cat-date" type="date" value={catDate} onChange={(e) => setCatDate(e.target.value)} />
                  </div>
                </div>
                <button className="btn" type="submit">Ask about catering</button>
                <p className="muted" style={{ fontSize: 13, margin: "8px 0 0" }}>Demo form — your request stays in this browser.</p>
              </form>
            )}
          </div>
        </section>

        {/* Story / about */}
        <section id="about" className="story" aria-labelledby="story-heading">
          <div className="story-photo">
            <img src={STORY_PHOTO} alt="Smoky jollof rice with grilled chicken" loading="lazy" width={1200} height={900} />
          </div>
          <div>
            <p className="section-eyebrow">Our story</p>
            <h2 id="story-heading">A neighbour&apos;s kitchen, not a chain.</h2>
            <p>
              Adwoa started cooking for her street in Osu — one pot of jollof at a
              time. The queue got longer, so the kitchen got bigger. Nothing
              about the food changed: still cooked to order, still generous,
              still made for sharing.
            </p>
            <div className="story-stats">
              <div><strong>20</strong><span>dishes on the menu</span></div>
              <div><strong>7</strong><span>delivery areas in Accra</span></div>
              <div><strong>7 days</strong><span>open every week</span></div>
            </div>
          </div>
        </section>

        {/* Testimonials + app badges + newsletter */}
        <section id="contact" className="reviews" aria-labelledby="reviews-heading">
          <p className="section-eyebrow" style={{ textAlign: "center" }}>What regulars say</p>
          <h2 id="reviews-heading" style={{ textAlign: "center" }}>Hungry people, happy people.</h2>
          <p className="muted" style={{ textAlign: "center", marginTop: 0 }}>Sample reviews for this demo restaurant.</p>
          <div className="reviews-grid">
            <blockquote>
              <p>“The banku and tilapia tastes like my mother&apos;s. I order it every Friday — the pepper is serious.”</p>
              <footer>— Ama, Osu · ★★★★★</footer>
            </blockquote>
            <blockquote>
              <p>“Ordered jollof for the whole office. It arrived hot, on time, and there was nothing left.”</p>
              <footer>— Kwame, East Legon · ★★★★★</footer>
            </blockquote>
            <blockquote>
              <p>“Waakye in the morning, sobolo with it. The delivery rider even called when he was close.”</p>
              <footer>— Efua, Labone · ★★★★★</footer>
            </blockquote>
          </div>
          <div className="app-row">
            <span className="app-badge" aria-label="App coming soon — order on the web for now">
              <strong>Download on the</strong> App Store
            </span>
            <span className="app-badge" aria-label="App coming soon — order on the web for now">
              <strong>Get it on</strong> Google Play
            </span>
            <span className="muted" style={{ fontSize: 13 }}>App coming soon — order right here on the web for now.</span>
          </div>
          <div className="newsletter">
            <div>
              <h3 style={{ margin: "0 0 4px" }}>Get the week&apos;s specials first.</h3>
              <p className="muted" style={{ margin: 0 }}>One short email a week. New dishes, feast deals, no noise.</p>
            </div>
            {newsDone ? (
              <p role="status" style={{ margin: 0 }}><strong>You&apos;re in.</strong> Watch your inbox. (Demo — nothing was sent.)</p>
            ) : (
              <form
                className="newsletter-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newsEmail.includes("@")) setNewsDone(true);
                }}
              >
                <label htmlFor="news-email" className="sr-only">Email address</label>
                <input id="news-email" type="email" value={newsEmail} onChange={(e) => setNewsEmail(e.target.value)} placeholder="you@example.com" required />
                <button className="btn" type="submit" style={{ width: "auto" }}>Sign me up</button>
              </form>
            )}
          </div>
        </section>
      </main>

      {/* Footer: columns, locations, contact, hours */}
      <footer id="locations" className="site-footer">
        <div className="brand-stripe" aria-hidden="true" />
        <div className="footer-inner">
          <div className="footer-brand">
            <LogoLockup variant="dark" size={48} />
            <p className="brand-footer-tagline" style={{ color: "var(--cream)" }}>Cooked fresh in Osu, made for sharing.</p>
            <p>Home-style Ghanaian and continental food, cooked to order in Osu, Accra.</p>
          </div>
          <nav aria-label="About">
            <h3>About</h3>
            <a href="#about">Our story</a>
            <a href="#menu">The menu</a>
            <a href="#catering">Catering</a>
          </nav>
          <nav aria-label="Support">
            <h3>Support</h3>
            <a href="/customer">My orders</a>
            <a href="#contact">Contact</a>
            <a href="mailto:hello@adwoaskitchen.com">hello@adwoaskitchen.com</a>
          </nav>
          <nav aria-label="Legal">
            <h3>Legal</h3>
            <span>Demo only — no real food is ordered</span>
            <span>No real payment is taken</span>
            <span>Prices in Ghana cedis (GH₵)</span>
          </nav>
          <div>
            <h3>Visit us</h3>
            <p style={{ margin: "0 0 8px" }}>Adwoa&apos;s Kitchen, Osu, Accra<br />Open Mon–Sun, 8:00 – 21:00</p>
            <p style={{ margin: 0 }}>Delivery: Osu, East Legon, Airport City, Labone, Cantonments, Dzorwulu &amp; Kokomlemle.</p>
          </div>
        </div>
        <p className="footer-copy">© 2026 Adwoa&apos;s Kitchen — SAMPLE demo restaurant. Not a real business.</p>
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
            <button className="btn" style={{ flex: 1 }} onClick={() => setView("cart")}>
              See my order · {fulfilment === "delivery" ? "Delivery" : "Pickup"}
            </button>
          </div>
        </div>
      )}

      {/* ---------------- Customise modal ---------------- */}
      {view === "customise" && customDish && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setView("menu"); }}>
          <div className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="customise-heading" ref={modalRef} tabIndex={-1}>
            <div className="modal-stripe" aria-hidden="true" />
            <div className="modal-head">
              <div>
                <div className="modal-steps">MAKE IT YOURS</div>
                <h2 id="customise-heading">{customDish.name}</h2>
                <p className="muted" style={{ margin: "4px 0 0" }}>{customDish.desc}</p>
              </div>
              <button type="button" className="modal-close" onClick={() => setView("menu")} aria-label="Close">×</button>
            </div>
            <div className="dish-photo" style={{ background: customDish.gradient, marginTop: 16 }}>
              <img src={customDish.photo} alt={customDish.name} width={800} height={600} />
              {customDish.notes && <span className="tag" style={{ top: "auto", bottom: 10 }}>{customDish.notes}</span>}
            </div>
            {sizeAvailable(customDish) && (
              <fieldset className="customise-group">
                <legend>Size</legend>
                {(["Regular", "Large"] as Size[]).map((s) => (
                  <label key={s} className="pay-option">
                    <input type="radio" name="size" checked={customSize === s} onChange={() => setCustomSize(s)} />
                    <span><strong>{s}</strong><span className="muted" style={{ display: "block", fontSize: 13 }}>{s === "Large" ? `Bigger portion · +${ghs(LARGE_UPCHARGE)}` : "Our usual generous portion"}</span></span>
                  </label>
                ))}
              </fieldset>
            )}
            {extrasFor(customDish).length > 0 && (
              <fieldset className="customise-group">
                <legend>Extras</legend>
                {extrasFor(customDish).map((ex) => (
                  <label key={ex.id} className="pay-option">
                    <input
                      type="checkbox"
                      checked={customExtras.includes(ex.id)}
                      onChange={(e) =>
                        setCustomExtras((prev) =>
                          e.target.checked ? [...prev, ex.id] : prev.filter((x) => x !== ex.id)
                        )
                      }
                    />
                    <span><strong>{ex.label}</strong><span className="muted" style={{ display: "block", fontSize: 13 }}>+{ghs(ex.price)}</span></span>
                  </label>
                ))}
              </fieldset>
            )}
            <div className="field">
              <label htmlFor="custom-note">Note for the kitchen <span className="muted">(optional)</span></label>
              <input id="custom-note" value={customNote} onChange={(e) => setCustomNote(e.target.value)} placeholder='e.g. "no pepper", "extra plantain"' />
            </div>
            <div className="qty-row">
              <button className="btn-ghost qty-btn" onClick={() => setCustomQty((q) => Math.max(1, q - 1))} aria-label="One fewer">−</button>
              <strong className="qty-count" aria-live="polite">{customQty}</strong>
              <button className="btn-ghost qty-btn" onClick={() => setCustomQty((q) => q + 1)} aria-label="One more">+</button>
              <span className="price" style={{ marginLeft: "auto" }}>{ghs(customUnit * customQty)}</span>
            </div>
            <button className="btn" onClick={addCustomised}>
              Add to my order · {ghs(customUnit * customQty)}
            </button>
          </div>
        </div>
      )}

      {/* ---------------- Cart drawer ---------------- */}
      {view === "cart" && (
        <div className="modal-backdrop drawer-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setView("menu"); }}>
          <div
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-heading"
            ref={modalRef}
            tabIndex={-1}
          >
            <div className="modal-stripe" aria-hidden="true" />
            <div className="modal-head">
              <div>
                <div className="modal-steps">YOUR ORDER</div>
                <h2 id="cart-heading">My order · {cartCount} item{cartCount === 1 ? "" : "s"}</h2>
                <p className="muted" style={{ margin: "4px 0 0" }}>
                  {fulfilment === "delivery" ? `Delivery to ${area} · ${ghs(DELIVERY_FEE)} · 45–60 min` : "Pickup in Osu · Free · about 25 min"}
                </p>
              </div>
              <button type="button" className="modal-close" onClick={() => setView("menu")} aria-label="Close order">×</button>
            </div>
            {cart.length === 0 ? (
              <div className="card" style={{ marginTop: 16 }}>
                <p style={{ margin: 0 }}>Your order is empty. Pick something tasty from the menu.</p>
                <button className="btn" style={{ marginTop: 12 }} onClick={() => { setView("menu"); scrollToId("menu"); }}>See the menu</button>
              </div>
            ) : (
              <>
                <div style={{ marginTop: 16 }}>
                  {cart.map((item) => {
                    const dish = dishById(item.dishId);
                    if (!dish) return null;
                    const key = item.key ?? cartKey(item.dishId, item.size, item.extras);
                    const detail = itemDetail(item);
                    return (
                      <div key={key} className="card cart-line">
                        <div style={{ display: "flex", gap: 12 }}>
                          <img src={dish.photo} alt="" width={72} height={72} style={{ borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                              <strong>{dish.name}</strong>
                              <span className="price" style={{ whiteSpace: "nowrap" }}>{ghs(itemUnitPrice(item) * item.qty)}</span>
                            </div>
                            {detail && <div className="muted" style={{ fontSize: 13 }}>{detail}</div>}
                            <div className="muted" style={{ fontSize: 13 }}>{ghs(itemUnitPrice(item))} each</div>
                            <div className="qty-row" style={{ marginTop: 8, marginBottom: 0 }}>
                              <button className="btn-ghost qty-btn" onClick={() => changeQty(key, -1)} aria-label={`Remove one ${dish.name}`}>−</button>
                              <strong className="qty-count" aria-live="polite">{item.qty}</strong>
                              <button className="btn-ghost qty-btn" onClick={() => changeQty(key, 1)} aria-label={`Add one more ${dish.name}`}>+</button>
                              <button className="btn-ghost btn-small" style={{ marginLeft: "auto" }} onClick={() => removeLine(key)}>Remove</button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="card">
                  <div className="summary-row"><span className="muted">Subtotal</span><span>{ghs(subtotal)}</span></div>
                  <div className="summary-row">
                    <span className="muted">{fulfilment === "delivery" ? "Delivery" : "Pickup"}</span>
                    <span>{deliveryFee === 0 ? "Free" : ghs(deliveryFee)}</span>
                  </div>
                  <div className="summary-row" style={{ marginTop: 4 }}>
                    <strong>Total</strong><strong className="price">{ghs(total)}</strong>
                  </div>
                  <p className="muted" style={{ marginBottom: 0 }}>
                    {subtotal < MIN_ORDER
                      ? `Minimum order is ${ghs(MIN_ORDER)} — add ${ghs(MIN_ORDER - subtotal)} more.`
                      : fulfilment === "delivery" ? "Estimated delivery: 45–60 minutes." : "Estimated pickup: about 25 minutes."}
                  </p>
                </div>
                <button className="btn" onClick={() => setView("checkout")} disabled={subtotal < MIN_ORDER}>
                  Checkout · {ghs(total)}
                </button>
                <button className="btn-ghost" style={{ marginTop: 8 }} onClick={() => { setView("menu"); scrollToId("menu"); }}>
                  Add more dishes
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* ---------------- Checkout modal (popup, never a page) ---------------- */}
      {view === "checkout" && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setView("cart"); }}>
          <div className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="checkout-heading" ref={modalRef} tabIndex={-1}>
            <div className="modal-stripe" aria-hidden="true" />
            <div className="modal-head">
              <div>
                <div className="modal-steps">CHECKOUT</div>
                <h2 id="checkout-heading">Your order</h2>
                <p className="muted" style={{ margin: "4px 0 0" }}>No account needed — just tell us who it&apos;s for and where it&apos;s going.</p>
              </div>
              <LogoMark size={44} />
              <button type="button" className="modal-close" onClick={() => setView("cart")} aria-label="Back to order">×</button>
            </div>

            <div className="card" style={{ marginTop: 16 }}>
              <h3 style={{ margin: "0 0 12px", fontSize: 18, fontFamily: "var(--font-body)" }}>Delivery or pickup?</h3>
              <div style={{ display: "flex", gap: 8 }} role="group" aria-label="Delivery or pickup">
                <button type="button" className="btn-ghost" style={{ flex: 1, borderColor: fulfilment === "delivery" ? "var(--accent-strong)" : "var(--line)", background: fulfilment === "delivery" ? "var(--accent-soft)" : "#fff" }} aria-pressed={fulfilment === "delivery"} onClick={() => setFulfilment("delivery")}>
                  Delivery · {ghs(DELIVERY_FEE)}
                </button>
                <button type="button" className="btn-ghost" style={{ flex: 1, borderColor: fulfilment === "pickup" ? "var(--accent-strong)" : "var(--line)", background: fulfilment === "pickup" ? "var(--accent-soft)" : "#fff" }} aria-pressed={fulfilment === "pickup"} onClick={() => setFulfilment("pickup")}>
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
                <label key={opt.id} className="pay-option">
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
                const dish = dishById(item.dishId);
                if (!dish) return null;
                const detail = itemDetail(item);
                return (
                  <div key={item.key ?? cartKey(item.dishId, item.size, item.extras)} className="summary-row">
                    <div>
                      {item.qty} × {dish.name}
                      {detail && <div className="muted" style={{ fontSize: 13 }}>{detail}</div>}
                    </div>
                    <div>{ghs(itemUnitPrice(item) * item.qty)}</div>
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
          <div className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="confirm-heading" ref={modalRef} tabIndex={-1}>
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
                const dish = dishById(item.dishId);
                if (!dish) return null;
                const detail = itemDetail(item);
                return (
                  <div key={item.key ?? cartKey(item.dishId, item.size, item.extras)} className="summary-row">
                    <div>
                      {item.qty} × {dish.name}
                      {detail && <div className="muted" style={{ fontSize: 13 }}>{detail}</div>}
                    </div>
                    <div className="price">{ghs(itemUnitPrice(item) * item.qty)}</div>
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
