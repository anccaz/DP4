import { useState } from "react";
import { styles } from "../styles/styles";

export default function Orders({
  orders,
  setCurrentView,
  onCancelOrder,
  onMarkDelivered,
  onStartReturn,
  onViewReturn,
}) {
  const [filter, setFilter] = useState("all");
  const [cancelTarget, setCancelTarget] = useState(null);

  const formatPrice = (amount) =>
    typeof amount === "number"
      ? `$${amount.toFixed(2)}`
      : "Not yet calculated";

  const filteredOrders = orders.filter((order) => {
    if (filter === "delivered") {
      return order.status === "Delivered";
    }

    if (filter === "active") {
      return (
        order.status !== "Delivered" &&
        order.status !== "Cancelled"
      );
    }

    return true;
  });

  const getDeliveryBadgeStyle = (status) => {
    switch (status) {
      case "Delivered":
        return { backgroundColor: "#dcfce7", color: "#15803d" };
      case "Pending Pickup":
        return { backgroundColor: "#fef3c7", color: "#92400e" };
      case "Pending Delivery":
        return { backgroundColor: "#dbeafe", color: "#1d4ed8" };
      case "Cancelled":
        return { backgroundColor: "#f1f5f9", color: "#475569" };
      default:
        return { backgroundColor: "#f1f5f9", color: "#475569" };
    }
  };

  const getReturnStatusInfo = (order) => {
    if (order.status === "Cancelled") {
      return {
        label: "Ineligible (Order Cancelled)",
        badgeStyle: { backgroundColor: "#f1f5f9", color: "#64748b" },
        nextStep: "No action needed. This order was cancelled and will not be billed or delivered.",
        eligibility: "Not eligible for return.",
      };
    }

    if (
      order.status === "Pending Delivery" ||
      order.status === "Pending Pickup"
    ) {
      return {
        label: "Not Yet Eligible",
        badgeStyle: { backgroundColor: "#f1f5f9", color: "#475569" },
        nextStep:
          order.status === "Pending Pickup"
            ? "Wait for store pickup readiness, or click Mark as Delivered to simulate pickup completion."
            : "Wait for your package to arrive, or click Mark as Delivered to simulate delivery.",
        eligibility: "Returns become available once the order is marked Delivered.",
      };
    }

    if (order.returnInitiated) {
      const isPickup = order.returnMethod === "Courier Pickup";
      return {
        label: `Return Slip Ready (${order.returnMethod})`,
        badgeStyle: { backgroundColor: "#ffedd5", color: "#9a3412" },
        nextStep: isPickup
          ? "Print your return slip, attach it to the outside of your sealed box, and place it by your front door for scheduled carrier pickup."
          : "Print your return slip (or open it on your device) and bring the item to any participating Sample Store counter for an immediate refund.",
        eligibility: order.returnDeadline
          ? `Complete drop-off or carrier pickup by ${order.returnDeadline}.`
          : "Return authorized. Complete handoff within 30 days.",
      };
    }

    return {
      label: "No Return Requested",
      badgeStyle: { backgroundColor: "#e2e8f0", color: "#334155" },
      nextStep:
        "No action needed unless you wish to return this item. Select Start a Return to choose a return method and generate your return slip.",
      eligibility: order.returnDeadline
        ? `Eligible for a full refund through ${order.returnDeadline}.`
        : "Eligible for return within 30 days of delivery.",
    };
  };

  const handleConfirmCancellation = () => {
    if (!cancelTarget) return;
    onCancelOrder(cancelTarget.id);
    setCancelTarget(null);
  };

  return (
    <div>
      <span style={styles.subLabel}>Order history</span>
      <h1 style={styles.pageHeading}>My Orders</h1>

      <p
        style={{
          color: "#64748b",
          fontSize: "16px",
          marginTop: "-20px",
          marginBottom: "24px",
        }}
      >
        View your orders, check delivery and return statuses, and manage
        your purchases.
      </p>

      <div style={styles.card}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          <h2 style={{ fontSize: "20px", margin: 0 }}>
            Your Orders
          </h2>

          <div
            role="group"
            aria-label="Filter orders"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
            }}
          >
            {[
              { id: "all", label: "All Orders" },
              { id: "active", label: "Active" },
              { id: "delivered", label: "Delivered" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={filter === item.id}
                style={{
                  ...styles.grayBtn,
                  fontSize: "14px",
                  backgroundColor:
                    filter === item.id
                      ? "#fde68a"
                      : "#eef2f6",
                  border:
                    filter === item.id
                      ? "2px solid #d99915"
                      : "2px solid transparent",
                }}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <p
            style={{
              color: "#64748b",
              padding: "24px",
              textAlign: "center",
            }}
          >
            No orders found.
          </p>
        ) : (
          filteredOrders.map((order) => {
            const isPending = [
              "Pending Delivery",
              "Pending Pickup",
            ].includes(order.status);

            const canCancel = order.isDemo && isPending;
            const canMarkDelivered = order.isDemo && isPending;

            const canReturn =
              order.status === "Delivered" &&
              !order.returnInitiated;

            const hasReturn = Boolean(order.returnInitiated);
            const returnInfo = getReturnStatusInfo(order);

            return (
              <article
                key={order.id}
                style={{
                  backgroundColor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  padding: "24px",
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "20px",
                  marginBottom: "20px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    gap: "20px",
                    alignItems: "flex-start",
                    flex: "1 1 340px",
                  }}
                >
                  <div
                    aria-hidden="true"
                    style={{
                      width: "90px",
                      height: "90px",
                      backgroundColor: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "12px",
                      fontWeight: "700",
                      color: "#64748b",
                      flexShrink: 0,
                    }}
                  >
                    PRODUCT
                  </div>

                  <div style={{ flex: 1 }}>
                    <h3
                      style={{
                        fontSize: "19px",
                        fontWeight: "700",
                        margin: "0 0 6px",
                      }}
                    >
                      {order.productName}
                    </h3>

                    {order.quantity != null && (
                      <p
                        style={{
                          color: "#475569",
                          fontSize: "14px",
                          margin: "0 0 6px",
                        }}
                      >
                        Quantity: {order.quantity}
                        {order.size && ` · Size: ${order.size}`}
                        {order.color && ` · Color: ${order.color}`}
                      </p>
                    )}

                    <p
                      style={{
                        fontSize: "14px",
                        color: "#64748b",
                        margin: "0 0 12px",
                        overflowWrap: "anywhere",
                      }}
                    >
                      Order {order.id} • {order.store}
                    </p>

                    {/* Distinct Delivery Status vs. Return Status Badges */}
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "8px",
                        marginBottom: "14px",
                      }}
                    >
                      <span
                        style={{
                          ...getDeliveryBadgeStyle(order.status),
                          padding: "5px 12px",
                          borderRadius: "6px",
                          fontSize: "13px",
                          fontWeight: "700",
                        }}
                      >
                        Delivery Status:{" "}
                        {order.status === "Delivered" && order.deliveryDate
                          ? order.deliveryDate
                          : order.status}
                      </span>

                      <span
                        style={{
                          ...returnInfo.badgeStyle,
                          padding: "5px 12px",
                          borderRadius: "6px",
                          fontSize: "13px",
                          fontWeight: "700",
                        }}
                      >
                        Return Status: {returnInfo.label}
                      </span>
                    </div>

                    {order.isDemo ? (
                      <div style={{ marginBottom: "12px" }}>
                        <p
                          style={{
                            fontSize: "14px",
                            margin: "0 0 4px",
                          }}
                        >
                          Fulfillment:{" "}
                          {order.method === "pickup"
                            ? "Local Pickup"
                            : "Online Delivery"}{" "}
                          • Order Date:{" "}
                          {order.createdAt
                            ? new Date(
                                order.createdAt
                              ).toLocaleDateString()
                            : "Not available"}
                        </p>

                        <p
                          style={{
                            fontSize: "14px",
                            fontWeight: "600",
                            margin: 0,
                          }}
                        >
                          {order.totalPaid === null
                            ? "Subtotal"
                            : "Total Before Tax"}
                          :{" "}
                          {formatPrice(
                            order.totalPaid ?? order.itemPrice
                          )}
                        </p>

                        {order.totalPaid === null && (
                          <p
                            style={{
                              color: "#64748b",
                              fontSize: "13px",
                              margin: "4px 0 0",
                            }}
                          >
                            Shipping and tax not included.
                          </p>
                        )}
                      </div>
                    ) : (
                      <p
                        style={{
                          fontSize: "14px",
                          fontWeight: "600",
                          margin: "0 0 12px",
                        }}
                      >
                        Total Paid: {formatPrice(order.totalPaid)}
                      </p>
                    )}

                    {/* Clear Next Steps & Return Eligibility Box */}
                    <div
                      style={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #cbd5e1",
                        borderRadius: "8px",
                        padding: "12px 14px",
                        fontSize: "14px",
                        color: "#1e293b",
                        lineHeight: "1.5",
                      }}
                    >
                      <p style={{ margin: "0 0 4px" }}>
                        <strong>Next Step:</strong> {returnInfo.nextStep}
                      </p>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "13px",
                          color: "#475569",
                        }}
                      >
                        <strong>Return Eligibility:</strong>{" "}
                        {returnInfo.eligibility}
                        {hasReturn && order.returnReference
                          ? ` (RMA Reference: ${order.returnReference})`
                          : ""}
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                    minWidth: "175px",
                  }}
                >
                  {canReturn && (
                    <button
                      type="button"
                      style={styles.yellowBtn}
                      onClick={() => onStartReturn(order.id)}
                    >
                      Start a Return
                    </button>
                  )}

                  {hasReturn && (
                    <button
                      type="button"
                      style={styles.yellowBtn}
                      onClick={() => onViewReturn(order.id)}
                    >
                      View Return Slip
                    </button>
                  )}

                  {canMarkDelivered && (
                    <button
                      type="button"
                      style={styles.outlineBtn}
                      onClick={() => onMarkDelivered(order.id)}
                    >
                      Mark as Delivered
                    </button>
                  )}

                  {canCancel && (
                    <button
                      type="button"
                      style={{
                        ...styles.grayBtn,
                        color: "#b91c1c",
                        border: "1px solid #fca5a5",
                      }}
                      onClick={() => setCancelTarget(order)}
                    >
                      Cancel Order
                    </button>
                  )}

                  {!order.isDemo && (
                    <button
                      type="button"
                      style={styles.grayBtn}
                      onClick={() => setCurrentView("track")}
                    >
                      Track Delivery
                    </button>
                  )}

                  {order.status === "Cancelled" && (
                    <span
                      style={{
                        color: "#64748b",
                        fontSize: "14px",
                        fontWeight: "600",
                        textAlign: "center",
                      }}
                    >
                      Order Cancelled
                    </span>
                  )}
                </div>
              </article>
            );
          })
        )}

        {cancelTarget && (
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="cancel-order-title"
            aria-describedby="cancel-order-description"
            style={{
              border: "2px solid #fca5a5",
              borderRadius: "12px",
              backgroundColor: "#fff7f7",
              padding: "24px",
              marginBottom: "24px",
            }}
          >
            <h2
              id="cancel-order-title"
              style={{ marginTop: 0 }}
            >
              Cancel this order?
            </h2>

            <p id="cancel-order-description">
              Are you sure you want to cancel the order for{" "}
              <strong>{cancelTarget.productName}</strong>?
            </p>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <button
                type="button"
                style={{
                  ...styles.grayBtn,
                  backgroundColor: "#fee2e2",
                  color: "#991b1b",
                }}
                onClick={handleConfirmCancellation}
              >
                Yes, Cancel Order
              </button>

              <button
                type="button"
                style={styles.yellowBtn}
                onClick={() => setCancelTarget(null)}
              >
                Keep Order
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          style={styles.outlineBtn}
          onClick={() => setCurrentView("home")}
        >
          ← Back to Home
        </button>
      </div>
    </div>
  );
}