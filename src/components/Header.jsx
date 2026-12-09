import { styles } from "../styles/styles";
import cartIcon from "../assets/cart.png";

export default function Header({
  currentView,
  setCurrentView,
  isLoggedIn,
  onLogout,
  cartCount = 0,
}) {
  return (
    <header style={styles.nav}>
      <div style={styles.brand} onClick={() => setCurrentView("home")}>
        <div style={styles.logoCircle}></div>
        <span>Shopping Hub</span>
      </div>
      <nav style={styles.navLinks}>
        <span
          style={styles.navLink(currentView === "home")}
          onClick={() => setCurrentView("home")}
        >
          Home
        </span>
        <span
          style={styles.navLink(
            currentView === "orders" ||
              currentView === "track" ||
              currentView === "return" ||
              currentView === "returnConfirm",
          )}
          onClick={() => setCurrentView("orders")}
        >
          My Orders
        </span>
        <span
          style={styles.navLink(currentView === "myMessages")}
          onClick={() => setCurrentView("myMessages")}
        >
          Messages
        </span>
        {isLoggedIn ? (
          <span style={styles.navLink(false)} onClick={onLogout}>
            Log Out
          </span>
        ) : (
          <span
            style={styles.navLink(currentView === "login")}
            onClick={() => setCurrentView("login")}
          >
            Login
          </span>
        )}
        <span
          style={styles.navLink(currentView === "settings")}
          onClick={() => setCurrentView("settings")}
        >
          Settings
        </span>
        <button
          type="button"
          style={styles.cartButton}
          aria-label={`Shopping cart, ${cartCount} items`}
          aria-current={currentView === "cart" ? "page" : undefined}
          onClick={() => setCurrentView("cart")}
        >
          <img src={cartIcon} alt="" style={styles.cartIcon} />

          {cartCount > 0 && <span style={styles.cartBadge}>{cartCount}</span>}
        </button>
      </nav>
    </header>
  );
}
