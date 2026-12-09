const images = import.meta.glob("../assets/products/*.png", {
  eager: true,
  import: "default",
});

export const getProductImage = (productName) => {
  return images[`../assets/products/${productName}.png`];
};
