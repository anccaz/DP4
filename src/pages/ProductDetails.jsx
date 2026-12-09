
import { useState } from "react";
import { styles } from "../styles/styles";
import {
  getProductOptions,
  PRODUCT_COLORS,
  MAX_QUANTITY,
} from "../data/productOptions";
import "./ProductDetails.css";

export default function ProductDetails(props) {
  return (
    <ProductDetailsContent
      key={props.selectedProduct.id}
      {...props}
    />
  );
}

function ProductDetailsContent({
  selectedProduct,
  setCurrentView,
  onAddToCart,
}) {
  const options = getProductOptions(selectedProduct.id);

  const sizes = options.sizes ?? [];
  const colors = options.colors ?? [];

  const [selectedSize, setSelectedSize] = useState(
    sizes.length === 1 ? sizes[0] : ""
  );

  const [selectedColor, setSelectedColor] = useState(
    colors.length === 1 ? colors[0] : ""
  );

  const [quantity, setQuantity] = useState(1);

  const availabilityText = selectedProduct.inStock
    ? "In stock"
    : "Out of stock";

  const subtotal = selectedProduct.price * quantity;

  const canAddToCart =
    selectedProduct.inStock &&
    (sizes.length === 0 || sizes.includes(selectedSize)) &&
    (colors.length === 0 || colors.includes(selectedColor));

  const handleAddToCart = () => {
    if (!canAddToCart || !onAddToCart) return;

    onAddToCart({
      productId: selectedProduct.id,
      size: selectedSize || null,
      color: selectedColor || null,
      quantity,
    });
  };

  return (
    <div className="product-details-page">
      <div className="product-details-back">
        <button
          type="button"
          style={styles.outlineBtn}
          onClick={() => setCurrentView("search")}
        >
          ← Back to results
        </button>
      </div>

      <span style={styles.subLabel}>Product Details</span>

      <h1 style={styles.pageHeading}>
        {selectedProduct.name}
      </h1>

      <div className="product-details-grid">
        {/* Product image */}
        <div
          style={styles.card}
          className="product-details-image"
        >
          <div
            className="product-image-placeholder"
            aria-hidden="true"
          />

          <span className="product-image-label">
            Product photo
          </span>
        </div>

        {/* Product information */}
        <div
          style={styles.card}
          className="product-details-information"
        >
          <h2 className="product-details-name">
            {selectedProduct.name}
          </h2>

          <div className="product-details-store">
            Sold by {selectedProduct.store}
          </div>

          <div className="product-details-price">
            ${selectedProduct.price.toFixed(2)}
          </div>

          <p className="product-price-note">
            Price shown before tax
          </p>

          <p
            className={
              selectedProduct.inStock
                ? "product-in-stock"
                : "product-out-of-stock"
            }
          >
            <span aria-hidden="true">
              {selectedProduct.inStock ? "✓ " : "× "}
            </span>

            {availabilityText}
          </p>

          <hr className="product-details-divider" />

          {/* Product selection options */}
          <section
            className="product-selection"
            aria-labelledby="product-selection-heading"
          >
            <h3 id="product-selection-heading">
              Customize Your Product
            </h3>

            {sizes.length > 0 && (
              <fieldset
                className="product-option-group"
                disabled={!selectedProduct.inStock}
              >
                <legend>
                  Select size
                  {sizes.length > 1 && (
                    <span className="product-required">
                      {" "}(Required)
                    </span>
                  )}
                </legend>

                <div className="product-size-options">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={
                        selectedSize === size
                          ? "product-option-button product-option-selected"
                          : "product-option-button"
                      }
                      aria-pressed={selectedSize === size}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {colors.length > 0 && (
              <fieldset
                className="product-option-group"
                disabled={!selectedProduct.inStock}
              >
                <legend>
                  Select color
                  {colors.length > 1 && (
                    <span className="product-required">
                      {" "}(Required)
                    </span>
                  )}
                </legend>

                <div className="product-color-options">
                  {colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={
                        selectedColor === color
                          ? "product-color-button product-option-selected"
                          : "product-color-button"
                      }
                      aria-pressed={selectedColor === color}
                      onClick={() => setSelectedColor(color)}
                    >
                      <span
                        className="product-color-swatch"
                        style={{
                          backgroundColor:
                            PRODUCT_COLORS[color] ?? "#ffffff",
                        }}
                        aria-hidden="true"
                      />

                      <span>{color}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {/* Quantity selector */}
            <fieldset
              className="product-option-group"
              disabled={!selectedProduct.inStock}
            >
              <legend>Quantity</legend>

              <div className="product-quantity-control">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() =>
                    setQuantity((previous) =>
                      Math.max(1, previous - 1)
                    )
                  }
                >
                  −
                </button>

                <output
                  className="product-quantity-value"
                  aria-live="polite"
                  aria-label="Selected quantity"
                >
                  {quantity}
                </output>

                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={quantity >= MAX_QUANTITY}
                  onClick={() =>
                    setQuantity((previous) =>
                      Math.min(MAX_QUANTITY, previous + 1)
                    )
                  }
                >
                  +
                </button>
              </div>
            </fieldset>

            <div className="product-selection-summary">
              {selectedSize && (
                <p>
                  <strong>Size:</strong> {selectedSize}
                </p>
              )}

              {selectedColor && (
                <p>
                  <strong>Color:</strong> {selectedColor}
                </p>
              )}

              <p>
                <strong>Quantity:</strong> {quantity}
              </p>
            </div>

            <div className="product-subtotal">
              <span>Subtotal before tax</span>

              <strong aria-live="polite">
                ${subtotal.toFixed(2)}
              </strong>
            </div>

            {/* Cart action is enabled when connected in App.jsx */}
            {onAddToCart && (
              <>
                <button
                  type="button"
                  style={styles.yellowBtn}
                  className="product-add-to-cart"
                  disabled={!canAddToCart}
                  onClick={handleAddToCart}
                >
                  Add to Cart
                </button>

                {!canAddToCart && selectedProduct.inStock && (
                  <p className="product-selection-help">
                    Please select all required product options
                    before adding this item to your cart.
                  </p>
                )}

                {!selectedProduct.inStock && (
                  <p className="product-selection-help">
                    This product is currently unavailable.
                  </p>
                )}
              </>
            )}
          </section>

          <hr className="product-details-divider" />

          {/* Delivery and pickup information */}
          <section className="product-delivery-section">
            <h3>Delivery & Pickup</h3>

            <div className="product-delivery-row">
              <span>Local pickup:</span>

              <strong>
                {selectedProduct.inStock &&
                selectedProduct.localPickup
                  ? "Available"
                  : "Not available"}
              </strong>
            </div>

            <hr className="product-details-divider" />

            <div className="product-delivery-row">
              <span>Online delivery:</span>

              <strong>
                {!selectedProduct.inStock ||
                !selectedProduct.onlineDelivery
                  ? "Not available"
                  : selectedProduct.shipping}
              </strong>
            </div>
          </section>

          {/* Existing product actions */}
          <div className="product-details-actions">
            <button
              type="button"
              style={styles.grayBtn}
              onClick={() => setCurrentView("ask")}
            >
              Ask previous buyers
            </button>

            {!onAddToCart && (
              <button
                type="button"
                style={styles.yellowBtn}
                className="product-buying-button"
                disabled={!selectedProduct.inStock}
                onClick={() =>
                  setCurrentView("buyingOptions")
                }
              >
                View Buying Options
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product specifications */}
      <section
        style={styles.card}
        className="product-specifications"
      >
        <h2>Product Information</h2>

        <dl className="product-specifications-list">
          {Object.entries(selectedProduct.specs ?? {}).map(
            ([key, value]) => (
              <div
                key={key}
                className="product-specification-row"
              >
                <dt>
                  {key
                    .replace(/([A-Z])/g, " $1")
                    .replace(/^./, (letter) =>
                      letter.toUpperCase()
                    )}
                </dt>

                <dd>{value}</dd>
              </div>
            )
          )}
        </dl>
      </section>
    </div>
  );
}
