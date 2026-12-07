// Adwoa's Kitchen — SAMPLE demo data only. Not a real business.
export type Category = "Breakfast" | "Mains" | "Grills" | "Drinks" | "Desserts";

export interface Dish {
  id: string;
  name: string;
  desc: string;
  price: number; // GHS
  category: Category;
  tag?: string;
  notes?: string; // allergen / dietary note shown on the dish card
  gradient: string; // warm CSS gradient tile (fallback behind the photo)
  photo: string; // verified Pexels photo URL
}

export const CATEGORIES: Category[] = ["Breakfast", "Mains", "Grills", "Drinks", "Desserts"];

export const MENU: Dish[] = [
  // Breakfast
  { id: "b1", name: "Hausa Koko & Koose", desc: "Spiced millet porridge with bean cakes, groundnuts and sugar on the side.", price: 25, category: "Breakfast",  notes: "Contains groundnut · Served hot", gradient: "linear-gradient(135deg,#f6c177,#e08a3c)", photo: "https://images.pexels.com/photos/4502972/pexels-photo-4502972.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "b2", name: "Waakye Special", desc: "Rice and beans, spaghetti, gari, shito, egg and your choice of fish or chicken.", price: 45, category: "Breakfast",  notes: "Contains egg · Spicy shito on the side", tag: "Most ordered", gradient: "linear-gradient(135deg,#e8a04c,#b4552d)", photo: "https://images.pexels.com/photos/14846855/pexels-photo-14846855.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "b3", name: "Full English Breakfast", desc: "Eggs any style, sausage, beans, toast and grilled tomato.", price: 65, category: "Breakfast",  notes: "Contains egg · Served all day", gradient: "linear-gradient(135deg,#f2b879,#c96f2e)", photo: "https://images.pexels.com/photos/17486827/pexels-photo-17486827.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "b4", name: "Oats & Fruit Bowl", desc: "Warm oats with banana, pawpaw, groundnuts and honey.", price: 38, category: "Breakfast",  notes: "Contains groundnut · Vegetarian", gradient: "linear-gradient(135deg,#eec27a,#d97742)", photo: "https://images.pexels.com/photos/11094172/pexels-photo-11094172.jpeg?auto=compress&cs=tinysrgb&w=800" },
  // Mains
  { id: "m1", name: "Jollof Rice & Chicken", desc: "Smoky party jollof with grilled chicken, salad and fried plantain.", price: 70, category: "Mains",  notes: "Spicy · Serves 1", tag: "Most ordered", gradient: "linear-gradient(135deg,#e96832,#a83a1d)", photo: "https://images.pexels.com/photos/17952748/pexels-photo-17952748.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "m2", name: "Groundnut Soup & Omotuo", desc: "Rich groundnut soup with chicken, served with soft rice balls.", price: 65, category: "Mains",  notes: "Contains groundnut", gradient: "linear-gradient(135deg,#d98a4b,#8f4a1f)", photo: "https://images.pexels.com/photos/9546273/pexels-photo-9546273.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "m3", name: "Light Soup & Fufu", desc: "Light tomato soup with goat meat and your choice of fufu or banku.", price: 60, category: "Mains",  notes: "Spicy · Goat meat", gradient: "linear-gradient(135deg,#eab676,#b45a2a)", photo: "https://images.pexels.com/photos/19141526/pexels-photo-19141526.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "m4", name: "Fried Rice & Grilled Fish", desc: "Vegetable fried rice with grilled tilapia and pepper sauce.", price: 75, category: "Mains",  notes: "Spicy pepper sauce", gradient: "linear-gradient(135deg,#e07a3f,#93391a)", photo: "https://images.pexels.com/photos/5041493/pexels-photo-5041493.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "m5", name: "Banku & Tilapia", desc: "Banku with whole grilled tilapia, pepper and shito.", price: 80, category: "Mains",  notes: "Spicy · Whole fish — watch for bones", tag: "Chef's pick", gradient: "linear-gradient(135deg,#dd8a4a,#7c3f1c)", photo: "https://images.pexels.com/photos/34474380/pexels-photo-34474380.jpeg?auto=compress&cs=tinysrgb&w=800" },
  // Grills
  { id: "g1", name: "Grilled Tilapia (Whole)", desc: "Charcoal-grilled tilapia with yam chips and fresh pepper.", price: 90, category: "Grills",  notes: "Spicy · Whole fish — watch for bones", gradient: "linear-gradient(135deg,#e96832,#7a2e14)", photo: "https://images.pexels.com/photos/30635699/pexels-photo-30635699.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "g2", name: "Chicken Wings Platter", desc: "Six sticky grilled wings with chips and coleslaw.", price: 85, category: "Grills",  notes: "Sticky & spicy · Serves 1", gradient: "linear-gradient(135deg,#f09a52,#a84a22)", photo: "https://images.pexels.com/photos/16423838/pexels-photo-16423838.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "g3", name: "Beef Kebab & Chips", desc: "Smoky beef kebabs with chips, onions and spicy sauce.", price: 70, category: "Grills",  notes: "Spicy · Serves 1", gradient: "linear-gradient(135deg,#e58e4e,#8a3d16)", photo: "https://images.pexels.com/photos/5643427/pexels-photo-5643427.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "g4", name: "Mixed Grill Platter", desc: "Tilapia, chicken and kebab with yam chips — made to share.", price: 150, category: "Grills",  notes: "Made to share · Serves 2", tag: "For two", gradient: "linear-gradient(135deg,#d97a38,#6e2f12)", photo: "https://images.pexels.com/photos/28736727/pexels-photo-28736727.jpeg?auto=compress&cs=tinysrgb&w=800" },
  // Drinks
  { id: "d1", name: "Fresh Sobolo", desc: "Chilled hibiscus drink with ginger and pineapple.", price: 15, category: "Drinks",  notes: "Chilled · No alcohol", gradient: "linear-gradient(135deg,#c94f5e,#7c2430)", photo: "https://images.pexels.com/photos/31012762/pexels-photo-31012762.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "d2", name: "Palm Wine (Bottle)", desc: "Fresh palm wine, served chilled.", price: 20, category: "Drinks",  notes: "Chilled · Contains alcohol", gradient: "linear-gradient(135deg,#e8c07a,#a87b2e)", photo: "https://images.pexels.com/photos/14445978/pexels-photo-14445978.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "d3", name: "Fresh Fruit Juice", desc: "Pineapple, orange or watermelon — pressed to order.", price: 22, category: "Drinks",  notes: "Pressed to order", gradient: "linear-gradient(135deg,#f2b04e,#d2691e)", photo: "https://images.pexels.com/photos/9640787/pexels-photo-9640787.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "d4", name: "Bottled Water", desc: "Chilled 750ml bottled water.", price: 8, category: "Drinks",  notes: "Chilled 750ml", gradient: "linear-gradient(135deg,#e8d9b8,#b89b5e)", photo: "https://images.pexels.com/photos/2479095/pexels-photo-2479095.jpeg?auto=compress&cs=tinysrgb&w=800" },
  // Desserts
  { id: "s1", name: "Boflot & Chocolate Sauce", desc: "Warm puff-puff with chocolate dipping sauce.", price: 30, category: "Desserts",  notes: "Best eaten warm", gradient: "linear-gradient(135deg,#e0a05a,#8a5a24)", photo: "https://images.pexels.com/photos/19120108/pexels-photo-19120108.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "s2", name: "Fruit Salad Bowl", desc: "Pawpaw, pineapple, banana and watermelon with yoghurt.", price: 35, category: "Desserts",  notes: "With yoghurt · Vegetarian", gradient: "linear-gradient(135deg,#f2c14e,#d2691e)", photo: "https://images.pexels.com/photos/32845405/pexels-photo-32845405.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "s3", name: "Ice Cream (2 scoops)", desc: "Vanilla, chocolate or strawberry, with a wafer.", price: 28, category: "Desserts",  notes: "Contains milk · Vegetarian", gradient: "linear-gradient(135deg,#f6d8a8,#d98a4b)", photo: "https://images.pexels.com/photos/26063521/pexels-photo-26063521.jpeg?auto=compress&cs=tinysrgb&w=800" },
];

export type OrderStatus = 0 | 1 | 2 | 3; // Received, Preparing, On its way/Ready, Delivered/Collected

export interface CartItem {
  dishId: string;
  qty: number;
  note: string;
  key?: string; // dishId + size + extras, so two customisations stay separate lines
  size?: Size;
  extras?: string[];
  unitPrice?: number; // price of one unit incl. size + extras (dish.price when unset)
}

export type Size = "Regular" | "Large";
export const LARGE_UPCHARGE = 20;
export const MIN_ORDER = 30;

export interface Extra {
  id: string;
  label: string;
  price: number;
}
export const EXTRAS: Extra[] = [
  { id: "chicken", label: "Extra chicken", price: 20 },
  { id: "plantain", label: "Extra plantain", price: 10 },
  { id: "egg", label: "Extra egg", price: 8 },
];

export function extrasFor(dish: Dish): Extra[] {
  if (dish.category === "Mains" || dish.category === "Grills")
    return EXTRAS.filter((e) => e.id !== "egg");
  if (dish.category === "Breakfast")
    return EXTRAS.filter((e) => e.id === "egg");
  return [];
}

export function sizeAvailable(dish: Dish): boolean {
  return dish.category === "Mains" || dish.category === "Grills" || dish.category === "Breakfast";
}

export function unitPriceFor(dish: Dish, size?: Size, extras?: string[]): number {
  let p = dish.price;
  if (size === "Large") p += LARGE_UPCHARGE;
  for (const id of extras ?? []) {
    const e = EXTRAS.find((x) => x.id === id);
    if (e) p += e.price;
  }
  return p;
}

export function itemUnitPrice(item: CartItem): number {
  const dish = dishById(item.dishId);
  if (!dish) return 0;
  if (item.unitPrice !== undefined) return item.unitPrice;
  return unitPriceFor(dish, item.size, item.extras);
}

/** Short human detail for an order line, e.g. "Large · Extra chicken · note: no pepper". */
export function itemDetail(item: CartItem): string {
  const parts: string[] = [];
  if (item.size && item.size !== "Regular") parts.push(item.size);
  for (const id of item.extras ?? []) {
    const e = EXTRAS.find((x) => x.id === id);
    if (e) parts.push(e.label);
  }
  if (item.note) parts.push("note: " + item.note);
  return parts.join(" · ");
}

export interface Order {
  id: string; // e.g. AK-1001
  customerName: string;
  phone: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  fulfilment: "delivery" | "pickup";
  address?: string;
  area?: string;
  pickupTime?: string;
  payment: "momo" | "card" | "cash";
  momoNumber?: string;
  status: OrderStatus;
  placedAt: string; // ISO
  isSample?: boolean;
}

export const DELIVERY_AREAS = ["Osu", "East Legon", "Airport City", "Labone", "Cantonments", "Dzorwulu", "Kokomlemle"];
export const DELIVERY_FEE = 10;
export const PICKUP_SLOTS = ["12:00 – 12:30", "12:30 – 13:00", "13:00 – 13:30", "18:00 – 18:30", "18:30 – 19:00", "19:00 – 19:30"];

export const STATUS_LABELS_DELIVERY = ["Received", "Preparing", "On its way", "Delivered"];
export const STATUS_LABELS_PICKUP = ["Received", "Preparing", "Ready for pickup", "Collected"];

export function statusLabels(o: Order): string[] {
  return o.fulfilment === "pickup" ? STATUS_LABELS_PICKUP : STATUS_LABELS_DELIVERY;
}

export function ghs(n: number): string {
  return "GH₵" + n.toFixed(2).replace(/\.00$/, "");
}

export const ORDERS_KEY = "adwoa-orders";
export const SOLDOUT_KEY = "adwoa-soldout";
export const CART_KEY = "adwoa-cart";
export const ORDER_SEQ_KEY = "adwoa-order-seq";

export function loadOrders(): Order[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (raw) return JSON.parse(raw) as Order[];
  } catch {
    /* ignore */
  }
  const seed = seedOrders();
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(seed));
  } catch {
    /* ignore */
  }
  return seed;
}

export function saveOrders(orders: Order[]) {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch {
    /* ignore */
  }
}

export function nextOrderNumber(): string {
  // Seeded sample orders already use AK-1001..AK-1003, so a new order must
  // never reuse one of those IDs. Derive the next number from the highest
  // ID already in use (existing orders or the stored counter), starting
  // after the highest seeded ID.
  let maxSeen = 1003;
  try {
    const orders = loadOrders();
    for (const o of orders) {
      const m = /^AK-(\d+)$/.exec(o.id);
      if (m) maxSeen = Math.max(maxSeen, parseInt(m[1], 10));
    }
    const raw = localStorage.getItem(ORDER_SEQ_KEY);
    if (raw) maxSeen = Math.max(maxSeen, parseInt(raw, 10));
  } catch {
    /* ignore */
  }
  const seq = maxSeen + 1;
  try {
    localStorage.setItem(ORDER_SEQ_KEY, String(seq));
  } catch {
    /* ignore */
  }
  return "AK-" + seq;
}

function seedOrders(): Order[] {
  const now = Date.now();
  return [
    {
      id: "AK-1001",
      customerName: "Ama Serwaa",
      phone: "024 412 8890",
      items: [
        { dishId: "m1", qty: 2, note: "no pepper on one" },
        { dishId: "d1", qty: 2, note: "" },
      ],
      subtotal: 170,
      deliveryFee: 10,
      total: 180,
      fulfilment: "delivery",
      address: "12 Mango Street, Osu",
      area: "Osu",
      payment: "momo",
      momoNumber: "024 412 8890",
      status: 1,
      placedAt: new Date(now - 22 * 60000).toISOString(),
      isSample: true,
    },
    {
      id: "AK-1002",
      customerName: "Kwame Mensah",
      phone: "055 901 2345",
      items: [
        { dishId: "g1", qty: 1, note: "extra plantain" },
        { dishId: "d3", qty: 1, note: "" },
      ],
      subtotal: 112,
      deliveryFee: 0,
      total: 112,
      fulfilment: "pickup",
      pickupTime: "13:00 – 13:30",
      payment: "card",
      status: 0,
      placedAt: new Date(now - 6 * 60000).toISOString(),
      isSample: true,
    },
    {
      id: "AK-1003",
      customerName: "Efua Danso",
      phone: "020 777 4411",
      items: [
        { dishId: "b2", qty: 1, note: "" },
        { dishId: "s1", qty: 2, note: "" },
        { dishId: "d4", qty: 2, note: "" },
      ],
      subtotal: 121,
      deliveryFee: 10,
      total: 131,
      fulfilment: "delivery",
      address: "Plot 8, Jungle Road, East Legon",
      area: "East Legon",
      payment: "cash",
      status: 2,
      placedAt: new Date(now - 48 * 60000).toISOString(),
      isSample: true,
    },
  ];
}

export function loadSoldOut(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SOLDOUT_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function saveSoldOut(ids: string[]) {
  try {
    localStorage.setItem(SOLDOUT_KEY, JSON.stringify(ids));
  } catch {
    /* ignore */
  }
}

export function dishById(id: string): Dish | undefined {
  return MENU.find((d) => d.id === id);
}
