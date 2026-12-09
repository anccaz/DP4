import { useEffect, useState } from "react";
import { PRODUCTS } from "./data/products";
import { styles } from "./styles/styles";
import CategoryRibbon from "./components/CategoryRibbon";

import Home from "./pages/Home";
import Login from "./pages/Login";
import ProductBrowsing from "./pages/ProductBrowsing";
import ProductDetails from "./pages/ProductDetails";
import BuyingOptions from "./pages/BuyingOptions";
import PickupLocation from "./pages/PickupLocation";
import DeliveryAddress from "./pages/DeliveryAddress";
import OrderReview from "./pages/OrderReview";
import OrderConfirmation from "./pages/OrderConfirmation";
import Messages from "./pages/Messages";
import QuestionSubmitted from "./pages/QuestionSubmitted";
import MyMessages from "./pages/MyMessages";
import { SEED_QUESTIONS, WAITING_STATUS } from "./data/questions";
import Comparison from "./pages/Comparison";
import Orders from "./pages/Orders";
import Tracking from "./pages/Tracking";
import Returns from "./pages/Returns";
import ReturnConfirmation from "./pages/ReturnConfirmation";
import Settings from "./pages/Settings";
import { TEXT_SIZES } from "./data/settings";
import Header from "./components/Header";
import ShoppingCart from "./pages/ShoppingCart";
import { MAX_QUANTITY } from "./data/productOptions";
import {
  CART_KEY,
  cartItemId,
  validateCartItem,
  normalizeCart,
  addCartItem,
  updateCartQuantity,
  removeCartItem,
  getCartSummary,
  hasFreeShipping,
} from "./utils/cart";

const ORDERS_KEY = "shopping-hub-demo-orders";
const SAMPLE_ORDER_KEY = "shopping-hub-sample-orders";
const PREFERENCES_KEY = "shopping-hub-preferences";
const ACCOUNT_KEY = "shopping-hub-account";
const QUESTIONS_KEY = "shopping-hub-my-questions";
const NAVIGATION_KEY = "shopping-hub-navigation";

const DEFAULT_PREFERENCES = {
  textSize: "standard",
  notifications: "minimal",
  recommendations: true,
};

const DEFAULT_ACCOUNT = {
  name: "Shopping Hub Customer",
  email: "",
  phone: "",
};

const EMPTY_ADDRESS = {
  fullName: "",
  street: "",
  apartment: "",
  city: "",
  state: "",
  zip: "",
};

const SAMPLE_ORDER = {
  id: "#1042",
  productName: "Comfort Walking Shoes",
  store: "Sample Store",
  deliveryDate: "Delivered October 10",
  returnDeadline: "November 9, 2026",
  totalPaid: 59.99,
  status: "Delivered",
  returnInitiated: false,
  returnMethod: null,
  returnReference: null,
  trackingCode: "TRK-98234710-SH",
  method: "delivery",
  isDemo: false,
};

const VALID_VIEWS = [
  "home",
  "login",
  "search",
  "details",
  "cart",
  "buyingOptions",
  "pickupLocation",
  "deliveryAddress",
  "orderReview",
  "orderConfirmation",
  "ask",
  "myMessages",
  "submitted",
  "compare",
  "orders",
  "track",
  "return",
  "returnConfirm",
  "settings",
];

const CHECKOUT_VIEWS = [
  "buyingOptions",
  "pickupLocation",
  "deliveryAddress",
  "orderReview",
];

function loadSaved(key, defaults) {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : null;

    return parsed && typeof parsed === "object"
      ? { ...defaults, ...parsed }
      : defaults;
  } catch {
    return defaults;
  }
}

function loadArray(key, fallback = []) {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : null;
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Could not save ${key}:`, error);
  }
}

function loadNavigation() {
  const defaults = {
    currentView: "home",
    selectedProductId: PRODUCTS[0].id,
    checkoutItemId: null,
    activeOrderId: null,
    fulfillmentMethod: null,
    selectedReturnOrderId: null,
    selectedForCompare: [],
    searchQuery: "",
    pendingPickupStore: null,
    deliveryAddress: EMPTY_ADDRESS,
  };

  try {
    const saved = sessionStorage.getItem(NAVIGATION_KEY);
    const parsed = saved ? JSON.parse(saved) : {};

    return {
      ...defaults,
      currentView: VALID_VIEWS.includes(parsed.currentView)
        ? parsed.currentView
        : "home",
      selectedProductId: parsed.selectedProductId,
      checkoutItemId:
        typeof parsed.checkoutItemId === "string"
          ? parsed.checkoutItemId
          : null,
      activeOrderId: parsed.activeOrderId ?? null,
      fulfillmentMethod: parsed.fulfillmentMethod ?? null,
      selectedReturnOrderId: parsed.selectedReturnOrderId ?? null,
      selectedForCompare: Array.isArray(parsed.selectedForCompare)
        ? parsed.selectedForCompare.slice(0, 2)
        : [],
      searchQuery:
        typeof parsed.searchQuery === "string" ? parsed.searchQuery : "",
      pendingPickupStore: parsed.pendingPickupStore ?? null,
      deliveryAddress:
        parsed.deliveryAddress && typeof parsed.deliveryAddress === "object"
          ? { ...EMPTY_ADDRESS, ...parsed.deliveryAddress }
          : EMPTY_ADDRESS,
    };
  } catch {
    return defaults;
  }
}

function canReturnOrder(order) {
  return Boolean(order && order.status === "Delivered");
}

function isReturnEligible(order) {
  return Boolean(canReturnOrder(order) && !order.returnInitiated);
}

function isValidAddress(address) {
  if (!address) return false;

  return Boolean(
    address.fullName?.trim() &&
    address.street?.trim() &&
    address.city?.trim() &&
    address.state?.trim() &&
    /^\d{5}(-\d{4})?$/.test(address.zip?.trim() ?? ""),
  );
}

export default function App() {
  const [initialNavigation] = useState(loadNavigation);

  const [currentView, setCurrentView] = useState(initialNavigation.currentView);
  // Scroll to the top when navigating to a different page
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentView]);
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false);
  const [logoutMessage, setLogoutMessage] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [searchQuery, setSearchQuery] = useState(initialNavigation.searchQuery);
  // Store search input separately until the user submits it
  const [draftSearch, setDraftSearch] = useState(searchQuery);
  const [browseCategory, setBrowseCategory] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState(
    () =>
      PRODUCTS.find(
        (product) => product.id === initialNavigation.selectedProductId,
      ) || PRODUCTS[0],
  );

  // Shopping cart
  const [cartItems, setCartItems] = useState(() =>
    normalizeCart(loadArray(CART_KEY)),
  );
  const [cartMessage, setCartMessage] = useState("");
  const cartSummary = getCartSummary(cartItems);
  const [checkoutItemId, setCheckoutItemId] = useState(
    initialNavigation.checkoutItemId,
  );
  const checkoutItem = cartSummary.lines.find(
    (line) =>
      line.id === checkoutItemId && line.productId === selectedProduct.id,
  );
  const validCheckout = Boolean(checkoutItem && validateCartItem(checkoutItem));

  useEffect(() => {
    save(CART_KEY, cartItems);
  }, [cartItems]);

  const handleAddToCart = (selection) => {
    const item = validateCartItem(selection);
    if (!item) return;
    const existing = cartItems.find(
      (entry) => cartItemId(entry) === cartItemId(item),
    );
    const remaining = MAX_QUANTITY - (existing?.quantity ?? 0);
    setCartItems((previous) => addCartItem(previous, item));
    setCartMessage(
      remaining <= 0
        ? `This option is already at the maximum of ${MAX_QUANTITY} items.`
        : remaining < item.quantity
          ? `Added ${remaining} more. The maximum per option is ${MAX_QUANTITY}.`
          : "Product added to your cart.",
    );
    setCurrentView("cart");
  };

  const handleCartQuantityChange = (id, quantity) => {
    setCartItems((previous) => updateCartQuantity(previous, id, quantity));
    setCartMessage("");
  };

  const handleRemoveCartItem = (id) => {
    setCartItems((previous) => removeCartItem(previous, id));
    setCartMessage("Product removed from your cart.");
  };

  // Buying and checkout
  const [fulfillmentMethod, setFulfillmentMethod] = useState(
    initialNavigation.fulfillmentMethod,
  );
  const [activeOrderId, setActiveOrderId] = useState(
    initialNavigation.activeOrderId,
  );
  const [pendingPickupStore, setPendingPickupStore] = useState(
    initialNavigation.pendingPickupStore,
  );
  const [deliveryAddress, setDeliveryAddress] = useState(
    initialNavigation.deliveryAddress,
  );

  const handleCheckoutItem = (id) => {
    const line = cartSummary.lines.find((item) => item.id === id);
    if (!line || !validateCartItem(line)) return;
    setCheckoutItemId(line.id);
    setSelectedProduct(line.product);
    setFulfillmentMethod(null);
    setActiveOrderId(null);
    setPendingPickupStore(null);
    setDeliveryAddress({ ...EMPTY_ADDRESS });
    setCartMessage("");
    setCurrentView("buyingOptions");
  };

  // Comparison
  const [selectedForCompare, setSelectedForCompare] = useState(
    initialNavigation.selectedForCompare,
  );

  // Filters
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [filterPickup, setFilterPickup] = useState(false);
  const [filterOnline, setFilterOnline] = useState(false);
  const [filterFreeShipping, setFilterFreeShipping] = useState(false);
  const [filterInStock, setFilterInStock] = useState(false);
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterRating, setFilterRating] = useState(false);

  // Buyer questions
  const [userQuestions, setUserQuestions] = useState(() => {
    const saved = loadSaved(QUESTIONS_KEY, { items: [] });
    return Array.isArray(saved.items) ? saved.items : [];
  });

  useEffect(() => {
    save(QUESTIONS_KEY, { items: userQuestions });
  }, [userQuestions]);

  const productQuestions = [...SEED_QUESTIONS, ...userQuestions].filter(
    (question) => question.productId === selectedProduct.id,
  );

  const [newQuestionText, setNewQuestionText] = useState("");
  const [lastSubmittedQuestion, setLastSubmittedQuestion] = useState("");

  // Order history
  const [sampleOrders, setSampleOrders] = useState(() => {
    const saved = loadArray(SAMPLE_ORDER_KEY, [SAMPLE_ORDER]);
    const existing = saved.find((order) => order.id === SAMPLE_ORDER.id);
    return [existing ? { ...SAMPLE_ORDER, ...existing } : SAMPLE_ORDER];
  });

  const [demoOrders, setDemoOrders] = useState(() =>
    loadArray(ORDERS_KEY).filter((order) => order.isDemo === true),
  );

  // Returns
  const [selectedReturnOrderId, setSelectedReturnOrderId] = useState(
    initialNavigation.selectedReturnOrderId,
  );
  const [selectedReturnMethod, setSelectedReturnMethod] = useState("drop-off");

  useEffect(() => {
    save(ORDERS_KEY, demoOrders);
  }, [demoOrders]);

  useEffect(() => {
    save(SAMPLE_ORDER_KEY, sampleOrders);
  }, [sampleOrders]);

  // Account and settings
  const [preferences, setPreferences] = useState(() =>
    loadSaved(PREFERENCES_KEY, DEFAULT_PREFERENCES),
  );
  const [account, setAccount] = useState(() =>
    loadSaved(ACCOUNT_KEY, DEFAULT_ACCOUNT),
  );

  useEffect(() => {
    save(PREFERENCES_KEY, preferences);
  }, [preferences]);

  useEffect(() => {
    save(ACCOUNT_KEY, account);
  }, [account]);

  const textZoom =
    TEXT_SIZES[preferences.textSize]?.zoom ?? TEXT_SIZES.standard.zoom;

  const orders = [...demoOrders, ...sampleOrders];

  const activeOrder = orders.find((order) => order.id === activeOrderId);
  const selectedReturnOrder = orders.find(
    (order) => order.id === selectedReturnOrderId,
  );

  // Persist the active screen and checkout information
  useEffect(() => {
    try {
      sessionStorage.setItem(
        NAVIGATION_KEY,
        JSON.stringify({
          currentView,
          selectedProductId: selectedProduct.id,
          checkoutItemId,
          activeOrderId,
          fulfillmentMethod,
          selectedReturnOrderId,
          selectedForCompare,
          searchQuery,
          pendingPickupStore,
          deliveryAddress,
        }),
      );
    } catch (error) {
      console.warn("Could not save navigation:", error);
    }
  }, [
    currentView,
    selectedProduct,
    checkoutItemId,
    activeOrderId,
    fulfillmentMethod,
    selectedReturnOrderId,
    selectedForCompare,
    searchQuery,
    pendingPickupStore,
    deliveryAddress,
  ]);

  // Validate navigation state restored after a refresh
  useEffect(() => {
    let timeoutId;

    const redirect = (view) => {
      timeoutId = setTimeout(() => setCurrentView(view), 0);
    };

    const cleanup = () => clearTimeout(timeoutId);

    if (CHECKOUT_VIEWS.includes(currentView) && !validCheckout) {
      redirect("cart");
      return cleanup;
    }

    if (
      currentView === "orderConfirmation" &&
      (!activeOrder || !fulfillmentMethod)
    ) {
      redirect("orders");
      return cleanup;
    }

    if (currentView === "deliveryAddress" && fulfillmentMethod !== "delivery") {
      redirect("buyingOptions");
      return cleanup;
    }

    if (currentView === "pickupLocation" && fulfillmentMethod !== "pickup") {
      redirect("buyingOptions");
      return cleanup;
    }

    if (currentView === "orderReview") {
      const ready =
        selectedProduct.inStock &&
        (fulfillmentMethod === "pickup"
          ? Boolean(selectedProduct.localPickup && pendingPickupStore)
          : fulfillmentMethod === "delivery" &&
            selectedProduct.onlineDelivery &&
            isValidAddress(deliveryAddress));

      if (!ready) {
        redirect("buyingOptions");
        return cleanup;
      }
    }

    if (
      ["return", "returnConfirm"].includes(currentView) &&
      !selectedReturnOrder
    ) {
      redirect("orders");
      return cleanup;
    }

    if (
      currentView === "returnConfirm" &&
      selectedReturnOrder &&
      !selectedReturnOrder.returnInitiated
    ) {
      redirect("orders");
      return cleanup;
    }

    if (
      currentView === "return" &&
      selectedReturnOrder &&
      !canReturnOrder(selectedReturnOrder)
    ) {
      redirect("orders");
    }
    return cleanup;
  }, [
    currentView,
    validCheckout,
    activeOrder,
    fulfillmentMethod,
    pendingPickupStore,
    selectedProduct,
    deliveryAddress,
    selectedReturnOrder,
  ]);

  const handleNavigation = (view) => {
    setLogoutMessage("");
    if (!CHECKOUT_VIEWS.includes(view)) setCheckoutItemId(null);

    if (view === "home") {
      setSelectedForCompare([]);
      setSearchQuery("");
      setDraftSearch("");
      setBrowseCategory("all");
    }

    if (["return", "returnConfirm"].includes(view) && !selectedReturnOrderId) {
      setCurrentView("orders");
      return;
    }

    if (view === "ask") {
      setNewQuestionText("");
    }

    setCurrentView(view);
  };

  // Account
  const handleLogin = (email) => {
    setIsLoggedIn(true);
    setLogoutMessage("");
    setAccount((previous) => ({ ...previous, email }));
    setCurrentView("home");
  };

  const handleLogout = () => {
    setShowLogoutConfirmation(true);
  };

  const cancelLogout = () => {
    setShowLogoutConfirmation(false);
  };

  const confirmLogout = () => {
    setIsLoggedIn(false);
    setShowLogoutConfirmation(false);
    setLogoutMessage("You have successfully signed out!");
    setCurrentView("home");
  };

  // Product browsing
  const handleCategorySelect = (category) => {
    setBrowseCategory(category);
    setSearchQuery("");
    setDraftSearch("");

    // Reset all filters
    setMinPrice("");
    setMaxPrice("");
    setFilterPickup(false);
    setFilterOnline(false);
    setFilterFreeShipping(false);
    setFilterInStock(false);
    setFilterCategory("all");
    setFilterRating(false);

    setCurrentView("search");
  };

  const handleSearchSubmit = (event) => {
    if (event) event.preventDefault();
    setDraftSearch(searchQuery);
    setCurrentView("search");
  };

  const handleSelectProduct = (product) => {
    setCheckoutItemId(null);
    setSelectedProduct(product);
    setFulfillmentMethod(null);
    setActiveOrderId(null);
    setPendingPickupStore(null);
    setDeliveryAddress({ ...EMPTY_ADDRESS });
    setNewQuestionText("");
    setCurrentView("details");
  };

  // Comparison
  const toggleCompareCheckbox = (id) => {
    setSelectedForCompare((current) => {
      if (current.includes(id)) {
        return current.filter((item) => item !== id);
      }
      if (current.length >= 2) return current;
      return [...current, id];
    });
  };

  const handleRemoveComparedProduct = (id) => {
    setSelectedForCompare((current) => current.filter((item) => item !== id));
  };

  // Buyer questions
  const handlePostQuestion = (event) => {
    event.preventDefault();
    const text = newQuestionText.trim();

    if (!text || !selectedProduct) return;

    setLastSubmittedQuestion(text);

    setUserQuestions((previous) => [
      ...previous,
      {
        id: `Q-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        q: text,
        answer: null,
        status: WAITING_STATUS,
        postedAt: new Date().toISOString(),
        isUser: true,
      },
    ]);

    setNewQuestionText("");
    setCurrentView("submitted");
  };

  const handleDeleteQuestion = (questionId) => {
    setUserQuestions((previous) =>
      previous.filter((question) => question.id !== questionId),
    );
  };

  // Returns
  const handleStartReturn = (orderId) => {
    const order = orders.find((item) => item.id === orderId);
    if (!isReturnEligible(order)) return;

    setSelectedReturnOrderId(orderId);
    setSelectedReturnMethod("drop-off");
    setCurrentView("return");
  };

  const handleViewReturn = (orderId) => {
    const order = orders.find((item) => item.id === orderId);
    if (!order?.returnInitiated) return;

    setSelectedReturnOrderId(orderId);
    setSelectedReturnMethod(
      order.returnMethod === "Courier Pickup" ? "pickup" : "drop-off",
    );
    setCurrentView("returnConfirm");
  };

  const handleChangeReturnMethod = (orderId = selectedReturnOrderId) => {
    const order = orders.find((item) => item.id === orderId);
    if (!canReturnOrder(order)) return;

    setSelectedReturnOrderId(order.id);
    setSelectedReturnMethod(
      order.returnMethod === "Courier Pickup" ? "pickup" : "drop-off",
    );
    setCurrentView("return");
  };

  const handleConfirmReturn = () => {
    if (!canReturnOrder(selectedReturnOrder)) return;

    const orderId = selectedReturnOrder.id;
    const returnMethod =
      selectedReturnMethod === "drop-off" ? "Store Drop-off" : "Courier Pickup";

    const updateOrder = (order) =>
      order.id === orderId && canReturnOrder(order)
        ? {
            ...order,
            returnInitiated: true,
            returnMethod,
            returnReference:
              order.returnReference ||
              `RMA-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
            returnRequestedAt:
              order.returnRequestedAt || new Date().toISOString(),
            returnUpdatedAt: new Date().toISOString(),
          }
        : order;

    setSampleOrders((previous) => previous.map(updateOrder));
    setDemoOrders((previous) => previous.map(updateOrder));
    setCurrentView("returnConfirm");
  };

  const handleMarkDelivered = (orderId) => {
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + 30);

    setDemoOrders((previous) =>
      previous.map((order) =>
        order.id === orderId &&
        ["Pending Delivery", "Pending Pickup"].includes(order.status)
          ? {
              ...order,
              status: "Delivered",
              deliveryDate: `Delivered ${new Date().toLocaleDateString()}`,
              returnDeadline: deadlineDate.toLocaleDateString(),
            }
          : order,
      ),
    );
  };

  // Checkout: select a fulfillment method
  const handleBuyingOptionContinue = (method) => {
    if (!validCheckout || !selectedProduct.inStock) return;

    if (method === "pickup" && selectedProduct.localPickup) {
      setFulfillmentMethod("pickup");
      setPendingPickupStore(null);
      setCurrentView("pickupLocation");
      return;
    }

    if (method === "delivery" && selectedProduct.onlineDelivery) {
      setFulfillmentMethod("delivery");
      setCurrentView("deliveryAddress");
    }
  };

  // Checkout: select a pickup location
  const handlePickupLocationContinue = (store) => {
    if (
      !validCheckout ||
      !store ||
      !selectedProduct.inStock ||
      !selectedProduct.localPickup
    ) {
      return;
    }

    setFulfillmentMethod("pickup");
    setPendingPickupStore(store);
    setCurrentView("orderReview");
  };

  // Checkout: provide a delivery address
  const handleDeliveryAddressContinue = (address) => {
    if (
      !validCheckout ||
      !selectedProduct.inStock ||
      !selectedProduct.onlineDelivery ||
      !isValidAddress(address)
    ) {
      return;
    }

    setFulfillmentMethod("delivery");
    setDeliveryAddress({ ...address });
    setCurrentView("orderReview");
  };

  // Navigate back from the review screen
  const handleReviewBack = () => {
    setCurrentView(
      fulfillmentMethod === "pickup" ? "pickupLocation" : "deliveryAddress",
    );
  };

  // Create the order only after explicit confirmation
  const handlePlaceOrder = () => {
    if (!validCheckout || !selectedProduct.inStock) return;

    const isPickup = fulfillmentMethod === "pickup";
    const isDelivery = fulfillmentMethod === "delivery";

    if (!isPickup && !isDelivery) return;

    if (isPickup && (!selectedProduct.localPickup || !pendingPickupStore)) {
      return;
    }

    if (
      isDelivery &&
      (!selectedProduct.onlineDelivery || !isValidAddress(deliveryAddress))
    ) {
      return;
    }

    const freeShipping = hasFreeShipping(
      selectedProduct,
      checkoutItem.lineTotal,
    );

    const shippingCost = isPickup || freeShipping ? 0 : null;

    const total =
      shippingCost === null ? null : checkoutItem.lineTotal + shippingCost;

    const newOrder = {
      id: `SH-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      store: selectedProduct.store,
      itemPrice: checkoutItem.lineTotal,
      unitPrice: selectedProduct.price,
      quantity: checkoutItem.quantity,
      size: checkoutItem.size,
      color: checkoutItem.color,
      shippingCost,
      totalPaid: total,
      method: fulfillmentMethod,
      status: isPickup ? "Pending Pickup" : "Pending Delivery",
      createdAt: new Date().toISOString(),
      pickupStore: isPickup ? { ...pendingPickupStore } : null,
      deliveryAddress: isDelivery ? { ...deliveryAddress } : null,
      returnInitiated: false,
      returnMethod: null,
      returnReference: null,
      isDemo: true,
    };

    setDemoOrders((previous) => [newOrder, ...previous]);
    setCartItems((previous) => removeCartItem(previous, checkoutItem.id));
    setCheckoutItemId(null);
    setCartMessage(
      cartSummary.lines.length > 1
        ? "Order recorded. Remaining items are still in your cart."
        : "Order recorded. Your cart is empty.",
    );
    setActiveOrderId(newOrder.id);
    setCurrentView("orderConfirmation");
  };

  // Order management
  const handleCancelOrder = (orderId) => {
    setDemoOrders((previous) =>
      previous.map((order) =>
        order.id === orderId &&
        ["Pending Pickup", "Pending Delivery"].includes(order.status)
          ? { ...order, status: "Cancelled" }
          : order,
      ),
    );

    if (orderId === activeOrderId) {
      setActiveOrderId(null);
      setFulfillmentMethod(null);
    }
  };

  const handleCancelConfirmation = () => {
    if (activeOrderId) {
      handleCancelOrder(activeOrderId);
    }
    setCurrentView("orders");
  };

  return (
    <div style={{ ...styles.container, zoom: textZoom }}>
      <Header
        currentView={currentView}
        setCurrentView={handleNavigation}
        isLoggedIn={isLoggedIn}
        onLogout={handleLogout}
        cartCount={cartSummary.count}
      />

      {(currentView === "home" || currentView === "search") && (
        <CategoryRibbon onSelectCategory={handleCategorySelect} />
      )}

      {logoutMessage && (
        <div
          role="status"
          style={{
            backgroundColor: "#dcfce7",
            color: "#166534",
            padding: "12px",
            textAlign: "center",
            borderRadius: "8px",
            margin: "12px auto",
            maxWidth: "500px",
          }}
        >
          {logoutMessage}
        </div>
      )}

      {showLogoutConfirmation && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            style={{
              backgroundColor: "white",
              padding: "30px",
              borderRadius: "12px",
              width: "350px",
              maxWidth: "calc(100vw - 48px)",
            }}
          >
            <h2 id="logout-title">Sign Out?</h2>
            <p>
              Are you sure you want to sign out of your Shopping Hub account?
            </p>
            <div
              style={{
                display: "flex",
                gap: "12px",
                marginTop: "24px",
              }}
            >
              <button
                onClick={cancelLogout}
                style={{ ...styles.grayBtn, flex: 1 }}
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                style={{ ...styles.yellowBtn, flex: 1 }}
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      <main style={styles.main}>
        {currentView === "home" && (
          <Home
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            handleSearchSubmit={handleSearchSubmit}
            setCurrentView={handleNavigation}
            handleCategorySelect={handleCategorySelect}
          />
        )}

        {currentView === "login" && (
          <Login setCurrentView={handleNavigation} onLogin={handleLogin} />
        )}

        {currentView === "search" && (
          <ProductBrowsing
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            draftSearch={draftSearch}
            setDraftSearch={setDraftSearch}
            browseCategory={browseCategory}
            setBrowseCategory={setBrowseCategory}
            minPrice={minPrice}
            setMinPrice={setMinPrice}
            maxPrice={maxPrice}
            setMaxPrice={setMaxPrice}
            filterPickup={filterPickup}
            setFilterPickup={setFilterPickup}
            filterOnline={filterOnline}
            setFilterOnline={setFilterOnline}
            filterFreeShipping={filterFreeShipping}
            setFilterFreeShipping={setFilterFreeShipping}
            filterInStock={filterInStock}
            setFilterInStock={setFilterInStock}
            filterCategory={filterCategory}
            setFilterCategory={setFilterCategory}
            filterRating={filterRating}
            setFilterRating={setFilterRating}
            selectedForCompare={selectedForCompare}
            toggleCompareCheckbox={toggleCompareCheckbox}
            handleSelectProduct={handleSelectProduct}
            setCurrentView={handleNavigation}
          />
        )}

        {currentView === "details" && (
          <ProductDetails
            selectedProduct={selectedProduct}
            setCurrentView={handleNavigation}
            onAddToCart={handleAddToCart}
            selectedForCompare={selectedForCompare}
          />
        )}

        {currentView === "cart" && (
          <ShoppingCart
            summary={cartSummary}
            message={cartMessage}
            onQuantityChange={handleCartQuantityChange}
            onRemove={handleRemoveCartItem}
            onCheckout={handleCheckoutItem}
            onContinueShopping={() => {
              setCartMessage("");
              handleNavigation("search");
            }}
          />
        )}

        {currentView === "buyingOptions" && validCheckout && (
          <BuyingOptions
            key={selectedProduct.id}
            selectedProduct={selectedProduct}
            checkoutItem={checkoutItem}
            setCurrentView={handleNavigation}
            onContinue={handleBuyingOptionContinue}
          />
        )}

        {currentView === "pickupLocation" && validCheckout && (
          <PickupLocation
            key={selectedProduct.id}
            selectedProduct={selectedProduct}
            checkoutItem={checkoutItem}
            initialStoreId={pendingPickupStore?.id ?? null}
            onContinue={handlePickupLocationContinue}
            setCurrentView={handleNavigation}
          />
        )}

        {currentView === "deliveryAddress" && validCheckout && (
          <DeliveryAddress
            selectedProduct={selectedProduct}
            checkoutItem={checkoutItem}
            initialAddress={deliveryAddress}
            onContinue={handleDeliveryAddressContinue}
            setCurrentView={handleNavigation}
          />
        )}

        {currentView === "orderReview" && validCheckout && (
          <OrderReview
            selectedProduct={selectedProduct}
            checkoutItem={checkoutItem}
            method={fulfillmentMethod}
            pickupStore={pendingPickupStore}
            deliveryAddress={deliveryAddress}
            onBack={handleReviewBack}
            onConfirm={handlePlaceOrder}
          />
        )}

        {currentView === "orderConfirmation" && activeOrder && (
          <OrderConfirmation
            selectedProduct={
              PRODUCTS.find(
                (product) => product.id === activeOrder.productId,
              ) || selectedProduct
            }
            method={activeOrder.method}
            order={activeOrder}
            setCurrentView={handleNavigation}
            onCancel={handleCancelConfirmation}
          />
        )}

        {currentView === "orderConfirmation" && activeOrder && (
          <div className="pickup-no-print" style={{ marginTop: "20px" }}>
            <button
              type="button"
              style={styles.yellowBtn}
              onClick={() =>
                handleNavigation(cartSummary.count ? "cart" : "search")
              }
            >
              {cartSummary.count
                ? `Return to Cart (${cartSummary.count})`
                : "Continue Shopping"}
            </button>
          </div>
        )}

        {currentView === "ask" && (
          <Messages
            selectedProduct={selectedProduct}
            questions={productQuestions}
            newQuestionText={newQuestionText}
            setNewQuestionText={setNewQuestionText}
            handlePostQuestion={handlePostQuestion}
            setCurrentView={handleNavigation}
          />
        )}

        {currentView === "myMessages" && (
          <MyMessages
            questions={userQuestions}
            handleSelectProduct={handleSelectProduct}
            onDeleteQuestion={handleDeleteQuestion}
            setCurrentView={handleNavigation}
          />
        )}

        {currentView === "submitted" && (
          <QuestionSubmitted
            lastSubmittedQuestion={lastSubmittedQuestion}
            setCurrentView={handleNavigation}
          />
        )}

        {currentView === "compare" && (
          <Comparison
            selectedForCompare={selectedForCompare}
            handleSelectProduct={handleSelectProduct}
            onRemoveProduct={handleRemoveComparedProduct}
            setCurrentView={handleNavigation}
          />
        )}

        {currentView === "orders" && (
          <Orders
            orders={orders}
            setCurrentView={handleNavigation}
            onCancelOrder={handleCancelOrder}
            onMarkDelivered={handleMarkDelivered}
            onStartReturn={handleStartReturn}
            onViewReturn={handleViewReturn}
          />
        )}

        {currentView === "track" && (
          <Tracking setCurrentView={handleNavigation} />
        )}

        {currentView === "return" && selectedReturnOrder && (
          <Returns
            order={selectedReturnOrder}
            selectedReturnMethod={selectedReturnMethod}
            setSelectedReturnMethod={setSelectedReturnMethod}
            handleConfirmReturn={handleConfirmReturn}
            setCurrentView={handleNavigation}
          />
        )}

        {currentView === "returnConfirm" &&
          selectedReturnOrder?.returnInitiated && (
            <ReturnConfirmation
              order={selectedReturnOrder}
              onChangeReturnMethod={() =>
                handleChangeReturnMethod(selectedReturnOrder.id)
              }
              setCurrentView={handleNavigation}
            />
          )}

        {currentView === "settings" && (
          <Settings
            setCurrentView={handleNavigation}
            preferences={preferences}
            setPreferences={setPreferences}
            account={account}
            setAccount={setAccount}
          />
        )}
      </main>
    </div>
  );
}
