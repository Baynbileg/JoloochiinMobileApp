// Shape of one order in GET /driver/orders/available
export type OrderItem = {
  product_id: number;
  name: string;
  quantity: number;
  unit_price: number;
};

export type AvailableOrder = {
  id: number;
  delivery_address: string;
  created_at: string; // ISO timestamp
  items: OrderItem[];
};

// Flip to false once your REST API is running.
const USE_MOCK = true;

// Android emulator: http://10.0.2.2:3000
// Real phone: http://<your computer's LAN IP>:3000
const API_URL = "http://localhost:3000";

// TODO: replace with the JWT you get from /auth/login
const TOKEN = "";

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

const MOCK_ORDERS: AvailableOrder[] = [
  {
    id: 1,
    delivery_address: "Sukhbaatar district, Ulaanbaatar",
    created_at: minutesAgo(4),
    items: [
      { product_id: 2, name: "мопед", quantity: 1, unit_price: 2500000 },
      { product_id: 3, name: "Дуулга", quantity: 1, unit_price: 15000 },
    ],
  },
  {
    id: 2,
    delivery_address: "Bayanzurkh district, Ulaanbaatar",
    created_at: minutesAgo(17),
    items: [{ product_id: 3, name: "Дуулга", quantity: 2, unit_price: 15000 }],
  },
];

export async function getAvailableOrders(): Promise<AvailableOrder[]> {
  if (USE_MOCK) {
    await new Promise<void>((resolve) => setTimeout(resolve, 600));
    return MOCK_ORDERS;
  }

  const res = await fetch(`${API_URL}/driver/orders/available`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}