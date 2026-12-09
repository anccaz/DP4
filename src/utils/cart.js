import { PRODUCTS } from "../data/products";
import { getProductOptions, MAX_QUANTITY } from "../data/productOptions";

export const CART_KEY = "shopping-hub-cart";

export function cartItemId({ productId, size, color }) {
  return JSON.stringify([productId, size ?? null, color ?? null]);
}

export function validateCartItem(item) {
  if (!item || typeof item !== "object") return null;
  const product = PRODUCTS.find((p) => p.id === item.productId);
  if (!product?.inStock) return null;
  const { sizes = [], colors = [] } = getProductOptions(product.id);
  const size = item.size ?? null;
  const color = item.color ?? null;
  if (sizes.length ? !sizes.includes(size) : size !== null) return null;
  if (colors.length ? !colors.includes(color) : color !== null) return null;
  if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QUANTITY) return null;
  return { productId: product.id, size, color, quantity: item.quantity };
}

export function addCartItem(items, selection) {
  const item = validateCartItem(selection);
  if (!item) return items;
  const id = cartItemId(item);
  const existing = items.find((entry) => cartItemId(entry) === id);
  if (!existing) return [...items, item];
  return items.map((entry) => cartItemId(entry) === id
    ? { ...entry, quantity: Math.min(MAX_QUANTITY, entry.quantity + item.quantity) }
    : entry);
}

export function normalizeCart(items) {
  return Array.isArray(items) ? items.reduce(addCartItem, []) : [];
}

export function updateCartQuantity(items, id, quantity) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) return items;
  return items.map((item) => cartItemId(item) === id ? { ...item, quantity } : item);
}

export function removeCartItem(items, id) {
  return items.filter((item) => cartItemId(item) !== id);
}

export function getCartSummary(items) {
  const lines = items.flatMap((item) => {
    const product = PRODUCTS.find((p) => p.id === item.productId);
    return product ? [{ ...item, id: cartItemId(item), product, lineTotal: Math.round(product.price * 100) * item.quantity / 100 }] : [];
  });
  return {
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal: lines.reduce((sum, line) => sum + Math.round(line.lineTotal * 100), 0) / 100,
  };
}

export function hasFreeShipping(product, subtotal) {
  const description = product.shipping.toLowerCase().trim();
  const threshold = description.match(/over\s*\$(\d+(?:\.\d+)?)/);
  if (threshold) return subtotal > Number(threshold[1]);
  return description === "free shipping" || description === "free delivery";
}
