
// Selectable options for products in the demo catalog.

export const PRODUCT_OPTIONS = {
  "prod-1": {
    sizes: ["7", "8", "9", "10", "11", "12"],
    colors: ["Black", "White", "Gray"],
  },
  "prod-2": {
    sizes: ["7", "8", "9", "10", "11", "12"],
    colors: ["Black", "White", "Navy"],
  },
  "prod-3": {
    colors: ["Black", "Silver"],
  },
  "prod-4": {
    colors: ["Black", "Silver"],
  },
  "prod-5": {
    sizes: ["7", "8", "9", "10", "11", "12"],
    colors: ["White", "Gray", "Black"],
  },
  "prod-6": {
    sizes: ["7", "8", "9", "10", "11", "12"],
    colors: ["Black", "Gray"],
  },
  "prod-7": {
    colors: ["Black", "White"],
  },
  "prod-8": {
    colors: ["Black", "Silver"],
  },
  "prod-9": {
    colors: ["White"],
  },
  "prod-10": {
    colors: ["Beige"],
  },
  "prod-11": {
    colors: ["Blue"],
  },
  "prod-12": {
    colors: ["White"],
  },
};

export const PRODUCT_COLORS = {
  Black: "#222222",
  White: "#ffffff",
  Gray: "#94a3b8",
  Navy: "#1e3a5f",
  Silver: "#c0c0c0",
  Beige: "#e8dcc8",
  Blue: "#2563eb",
};

export const MAX_QUANTITY = 10;

export function getProductOptions(productId) {
  return PRODUCT_OPTIONS[productId] ?? {};
}
