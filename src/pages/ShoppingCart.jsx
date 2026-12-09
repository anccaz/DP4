import { styles } from "../styles/styles";
import { MAX_QUANTITY } from "../data/productOptions";
import "./ShoppingCart.css";

const money = (amount) => `$${amount.toFixed(2)}`;

export default function ShoppingCart({
  summary, message, onQuantityChange, onRemove, onContinueShopping, onCheckout,
}) {
  const { lines, count, subtotal } = summary;

  return (
    <div className="shopping-cart-page">
      <span style={styles.subLabel}>Shopping Cart</span>
      <h1 style={styles.pageHeading}>Your Shopping Cart</h1>
      <p className="cart-description">{count} {count === 1 ? "item" : "items"} in your cart</p>
      <p role="status" className={message ? "cart-message" : "cart-status"}>{message}</p>
      {lines.length === 0 ? (
        <section className="cart-panel">
          <h2>Your cart is empty</h2>
          <p>Browse products and add the items you would like to purchase.</p>
          <button type="button" style={styles.yellowBtn} onClick={onContinueShopping}>Continue Shopping</button>
        </section>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {lines.map((line) => (
              <article className="cart-panel cart-item" key={line.id}>
                <h2>{line.product.name}</h2>
                <p className="cart-description">Sold by {line.product.store}</p>
                <div className="cart-options">
                  {line.size && <span>Size: {line.size}</span>}
                  {line.color && <span>Color: {line.color}</span>}
                </div>
                <div className="cart-item-row">
                  <div>
                    <span className="cart-quantity-label">Quantity</span>
                    <div className="cart-quantity">
                      <button type="button" disabled={line.quantity <= 1} aria-label={`Decrease quantity of ${line.product.name}, ${line.size ?? "standard size"}, ${line.color ?? "standard color"}`} onClick={() => onQuantityChange(line.id, line.quantity - 1)}>−</button>
                      <output aria-label="Quantity">{line.quantity}</output>
                      <button type="button" disabled={line.quantity >= MAX_QUANTITY} aria-label={`Increase quantity of ${line.product.name}, ${line.size ?? "standard size"}, ${line.color ?? "standard color"}`} onClick={() => onQuantityChange(line.id, line.quantity + 1)}>+</button>
                    </div>
                  </div>
                  <div className="cart-line-price">
                    <strong>{money(line.lineTotal)}</strong>
                    <span>{money(line.product.price)} each</span>
                  </div>
                </div>
                <button type="button" style={{ ...styles.yellowBtn, minHeight: "48px" }}
                  aria-label={`Checkout ${line.product.name}, ${line.size ?? "standard size"}, ${line.color ?? "standard color"}`}
                  onClick={() => onCheckout(line.id)}>Checkout this item</button>
                <button type="button" className="cart-remove" aria-label={`Remove ${line.product.name}, ${line.size ?? "standard size"}, ${line.color ?? "standard color"}`} onClick={() => onRemove(line.id)}>Remove item</button>
              </article>
            ))}
          </div>
          <aside className="cart-panel cart-summary" aria-labelledby="cart-summary-heading">
            <h2 id="cart-summary-heading">Order Summary</h2>
            <div className="cart-total"><span>Subtotal ({count} {count === 1 ? "item" : "items"})</span><strong>{money(subtotal)}</strong></div>
            <p className="cart-description">Shipping and tax are not included.</p>
            <button type="button" style={{ ...styles.yellowBtn, minHeight: "48px" }} onClick={() => onCheckout(lines[0].id)}>Proceed to Checkout</button>
            <p className="cart-description">Items are ordered separately. Start with the first item, or choose Checkout this item. Other items stay in your cart.</p>
            <button type="button" style={styles.outlineBtn} onClick={onContinueShopping}>← Continue Shopping</button>
          </aside>
        </div>
      )}
    </div>
  );
}
