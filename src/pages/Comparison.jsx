
import { useState } from "react";
import { PRODUCTS } from "../data/products";
import { styles } from "../styles/styles";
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
      getValue: (product) => product.specs?.[key] ?? "N/A",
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

          <p>Select two products to compare their prices and features.</p>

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
          {/* Product summaries */}
          <div className="comparison-summary">
            {comparedProducts.map((product) => {
              const isLowestPrice =
                savings > 0 && product.price === lowestPrice;

              const isHighestRated =
                highestRating !== lowestRating &&
                product.rating === highestRating;

              return (
                <article
                  key={product.id}
                  className="comparison-product"
                >
                  <h2>{product.name}</h2>

                  <p className="comparison-store">
                    {product.store}
                  </p>

                  <div className="comparison-price">
                    ${product.price.toFixed(2)}
                  </div>

                  {isLowestPrice && (
                    <span className="comparison-highlight">
                      Lowest price · Save ${savings.toFixed(2)}
                    </span>
                  )}

                  <div className="comparison-rating">
                    <span aria-hidden="true">★ </span>
                    {product.rating} / 5
                  </div>

                  {isHighestRated && (
                    <span className="comparison-highlight">
                      Highest rating
                    </span>
                  )}

                  <p
                    className={
                      product.inStock
                        ? "comparison-in-stock"
                        : "comparison-out-of-stock"
                    }
                  >
                    {product.inStock ? "In Stock" : "Out of Stock"}
                  </p>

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
              Differing product characteristics are highlighted.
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
                      const different = hasDifference(row);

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
