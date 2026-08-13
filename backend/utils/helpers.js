export function productRowToJSON(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    variety: row.variety,
    packQty: row.pack_qty,
    packUnit: row.pack_unit,
    price: row.price,
    stock: row.stock,
    sowingSeason: row.sowing_season,
    germination: row.germination,
    description: row.description,
    badge: row.badge,
    imageUrl: row.image_url || "",
    createdAt: row.created_at
  };
}

export function orderRowToJSON(row, items) {
  return {
    id: row.id,
    date: row.date,
    customerId: row.customer_id,
    customer: {
      name: row.customer_name,
      phone: row.customer_phone,
      email: row.customer_email,
      address: row.customer_address,
      city: row.customer_city,
      state: row.customer_state,
      pincode: row.customer_pincode
    },
    items: items.map(it => ({
      productId: it.product_id,
      name: it.name,
      variety: it.variety,
      packQty: it.pack_qty,
      packUnit: it.pack_unit,
      price: it.price,
      qty: it.qty
    })),
    subtotal: row.subtotal,
    shipping: row.shipping,
    codFee: row.cod_fee,
    total: row.total,
    payment: { method: row.payment_method, status: row.payment_status },
    status: row.status
  };
}

export const REMOTE_STATES = ["Andaman and Nicobar Islands", "Lakshadweep", "Ladakh"];
export const ORDER_STAGES = ["Pending", "Confirmed", "Packed", "Shipped", "Delivered"];

export function calcShipping(subtotal, state) {
  if (subtotal <= 0) return 0;
  let ship = subtotal >= 499 ? 0 : 49;
  if (REMOTE_STATES.includes(state)) ship += 100;
  return ship;
}

export function calcCOD(subtotal, method) {
  if (method !== "cod") return 0;
  return subtotal >= 999 ? 0 : 25;
}

export function genOrderId() {
  return "HSO" + Date.now().toString().slice(-8) + Math.floor(Math.random() * 90 + 10);
}
