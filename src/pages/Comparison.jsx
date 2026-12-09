import { useState } from "react";
import { PRODUCTS } from "../data/products";
import { styles } from "../styles/styles";
import { getProductImage } from "../data/productImages";
import "./Comparison.css";

export default function Comparison({
  selectedForCompare,
  handleSelectProduct,
  onRemoveProduct,
  setCurrentView,
}) {
  const [onlyDifferences, setOnlyDifferences] = useState(false);

  const comparedProducts = selectedForCompare
    .map((id) => PRODUCTS.find((product) => product.id === id))
    .filter(Boolean);

  const canCompare = comparedProducts.length === 2;

  const differentCategories =
    canCompare &&
    comparedProducts[0].category !== comparedProducts[1].category;

  const lowestPrice = Math.min(
    ...comparedProducts.map((product) => product.price)
  );

  const highestPrice = Math.max(
    ...comparedProducts.map((product) => product.price)
  );

  const highestRating = Math.max(
    ...comparedProducts.map((product) => product.rating)
  );

  const lowestRating = Math.min(
    ...comparedProducts.map((product) => product.rating)
  );

  const savings = highestPrice - lowestPrice;

  const specKeys = [
    ...new Set(
      comparedProducts.flatMap((product) =>
        Object.keys(product.specs ?? {})
      )
    ),
  ];

  const comparisonRows = [
    {
      label: "Store",
      getValue: (product) => product.store,
    },
    {
      label: "Availability",
      getValue: (product) =>
        product.inStock ? "In Stock" : "Out of Stock",
    },
    {
      label: "Shipping",
      getValue: (product) => product.shipping,
    },
    {
      label: "Local Pickup",
      getValue: (product) =>
        product.localPickup ? "Available" : "Not Available",
    },
    ...specKeys.map((key) => ({
      label: key
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (letter) => letter.toUpperCase()),
      getValue: (product) => product.specs?.[key] ?? "Not listed",
    })),
  ];

  const hasDifference = (row) =>
    new Set(
      comparedProducts.map((product) => row.getValue(product))
    ).size > 1;

  const visibleRows = onlyDifferences
    ? comparisonRows.filter(hasDifference)
    : comparisonRows;

  return (
    <div className="comparison-page">
      <span style={styles.subLabel}>Decision Support</span>

      <h1 style={styles.pageHeading}>Product Comparison</h1>

      <p className="comparison-description">
        Compare prices, ratings and product features to find
        the right product for your needs.
      </p>

      {comparedProducts.length > 0 && (
        <div className="comparison-selected">
          {comparedProducts.map((product) => (
            <button
              key={product.id}
              type="button"
              style={styles.outlineBtn}
              onClick={() => onRemoveProduct(product.id)}
              aria-label={`Remove ${product.name} from comparison`}
            >
              {product.name} ×
            </button>
          ))}
        </div>
      )}

      {!canCompare ? (
        <div style={styles.card}>
          <p role="status">
            {comparedProducts.length === 0
              ? "No products selected."
              : "One product selected."}
          </p>

          <p>
            Select two products to compare their prices and features.
          </p>

          <button
            type="button"
            style={styles.yellowBtn}
            onClick={() => setCurrentView("search")}
          >
            Choose Products
          </button>
        </div>
      ) : (
        <>
          {/* Category warning */}
          {differentCategories && (
            <section
              className="comparison-category-warning"
              aria-labelledby="comparison-warning-title"
            >
              <span
                className="comparison-warning-icon"
                aria-hidden="true"
              >
                i
              </span>

              <div className="comparison-warning-content">
                <h2 id="comparison-warning-title">
                  Comparing different product categories
                </h2>

                <p>
                  You selected products from{" "}
                  <strong>{comparedProducts[0].category}</strong>
                  {" "}and{" "}
                  <strong>{comparedProducts[1].category}</strong>.
                  Some features may not be directly comparable.
                </p>

                <p>
                  For a more useful comparison, consider choosing
                  similar products.
                </p>

                <button
                  type="button"
                  className="comparison-warning-button"
                  onClick={() => setCurrentView("search")}
                >
                  Choose Similar Products
                </button>
              </div>
            </section>
          )}

          {/* Product summaries */}
          <div className="comparison-summary">
            {comparedProducts.map((product) => {
              const isLowestPrice =
                !differentCategories &&
                savings > 0 &&
                product.price === lowestPrice;

              const isHighestRated =
                !differentCategories &&
                highestRating !== lowestRating &&
                product.rating === highestRating;

              const priceDifference = product.price - lowestPrice;
              const ratingDifference = highestRating - product.rating;

              return (
                <article
                  key={product.id}
                  className="comparison-product"
                >
                  {/* Product information */}
                  <div className="comparison-product-header">
                    <img
                      src={getProductImage(product.name)}
                      alt={product.name}
                      className="comparison-product-image"
                    />
                    <span className="comparison-category">
                      {product.category}
                    </span>

                    <h2>{product.name}</h2>

                    <p className="comparison-store">
                      {product.store}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="comparison-metric">
                    <span className="comparison-metric-label">
                      Product Price
                    </span>

                    <div className="comparison-price">
                      ${product.price.toFixed(2)}
                    </div>

                    {!differentCategories && (
                      <div className="comparison-metric-note">
                        {isLowestPrice ? (
                          <span className="comparison-highlight">
                            <span aria-hidden="true">✓ </span>
                            Save ${savings.toFixed(2)}
                          </span>
                        ) : savings > 0 ? (
                          <span className="comparison-neutral">
                            ${priceDifference.toFixed(2)} more
                          </span>
                        ) : (
                          <span className="comparison-neutral">
                            Same price
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Customer rating */}
                  <div className="comparison-metric">
                    <span className="comparison-metric-label">
                      Customer Rating
                    </span>

                    <div className="comparison-rating">
                      <span
                        className="comparison-star"
                        aria-hidden="true"
                      >
                        ★
                      </span>

                      {product.rating.toFixed(1)} / 5
                    </div>

                    {!differentCategories && (
                      <div className="comparison-metric-note">
                        {isHighestRated ? (
                          <span className="comparison-highlight">
                            <span aria-hidden="true">✓ </span>
                            Highest rating
                          </span>
                        ) : highestRating !== lowestRating ? (
                          <span className="comparison-neutral">
                            {ratingDifference.toFixed(1)} points lower
                          </span>
                        ) : (
                          <span className="comparison-neutral">
                            Same rating
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Availability */}
                  <div className="comparison-availability">
                    <span className="comparison-metric-label">
                      Availability
                    </span>

                    <span
                      className={
                        product.inStock
                          ? "comparison-in-stock"
                          : "comparison-out-of-stock"
                      }
                    >
                      <span aria-hidden="true">
                        {product.inStock ? "✓ " : "× "}
                      </span>

                      {product.inStock ? "In Stock" : "Out of Stock"}
                    </span>
                  </div>

                  {/* Product action */}
                  <button
                    type="button"
                    style={styles.yellowBtn}
                    className="comparison-select-button"
                    aria-label={`View details for ${product.name}`}
                    onClick={() => handleSelectProduct(product)}
                  >
                    View Product
                  </button>
                </article>
              );
            })}
          </div>

          {/* Product features */}
          <section className="comparison-features">
            <div className="comparison-toolbar">
              <h2>Product Features</h2>

              <label className="comparison-filter">
                <input
                  type="checkbox"
                  checked={onlyDifferences}
                  onChange={(event) =>
                    setOnlyDifferences(event.target.checked)
                  }
                />
                Show differences only
              </label>
            </div>

            <p className="comparison-description">
              {differentCategories
                ? "These products belong to different categories. Some specifications may not apply to both products."
                : "Differing product characteristics are highlighted."}
            </p>

            {visibleRows.length === 0 ? (
              <p role="status">
                No differences in the listed product features.
              </p>
            ) : (
              <div
                className="comparison-table-container"
                role="region"
                aria-label="Product comparison table"
                tabIndex={0}
              >
                <table className="comparison-table">
                  <caption>
                    Side-by-side product specifications
                  </caption>

                  <thead>
                    <tr>
                      <th scope="col">Feature</th>

                      {comparedProducts.map((product) => (
                        <th key={product.id} scope="col">
                          {product.name}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {visibleRows.map((row) => {
                      const different =
                        !differentCategories && hasDifference(row);

                      return (
                        <tr
                          key={row.label}
                          className={
                            different ? "comparison-different" : ""
                          }
                        >
                          <th scope="row">
                            {row.label}

                            {different && (
                              <span className="comparison-difference-label">
                                Different
                              </span>
                            )}
                          </th>

                          {comparedProducts.map((product) => (
                            <td key={product.id}>
                              {row.getValue(product)}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <button
        type="button"
        style={{
          ...styles.outlineBtn,
          marginTop: "24px",
        }}
        onClick={() => setCurrentView("search")}
      >
        ← Back to search results
      </button>
    </div>
  );
}
