import { styles } from "../styles/styles";

export default function Returns({
  order,
  selectedReturnMethod,
  setSelectedReturnMethod,
  handleConfirmReturn,
  setCurrentView,
}) {
  const canReturn = order?.status === "Delivered";
  const isUpdatingExisting = Boolean(order?.returnInitiated);

  const price =
    typeof order?.totalPaid === "number"
      ? `$${order.totalPaid.toFixed(2)}`
      : typeof order?.itemPrice === "number"
        ? `$${order.itemPrice.toFixed(2)}`
        : "Not available";

  if (!order) {
    return (
      <div>
        <h1 style={styles.pageHeading}>Start a Return</h1>
        <p>No order selected.</p>
        <button
          type="button"
          style={styles.outlineBtn}
          onClick={() => setCurrentView("orders")}
        >
          Back to My Orders
        </button>
      </div>
    );
  }

  return (
    <div>
      <span style={styles.subLabel}>Returns &amp; Refunds</span>
      <h1 style={styles.pageHeading}>
        {isUpdatingExisting ? "Change Return Method" : "Start a Return"}
      </h1>

      <div style={{ ...styles.card, maxWidth: "680px" }}>
        <h3
          style={{
            fontSize: "20px",
            fontWeight: "700",
            marginBottom: "8px",
          }}
        >
          Return for Order {order.id}
        </h3>

        <div
          style={{
            backgroundColor: "#f8fafc",
            padding: "16px",
            borderRadius: "8px",
            border: "1px solid #e2e8f0",
            marginBottom: "24px",
          }}
        >
          <p style={{ margin: "0 0 8px" }}>
            <strong>Product:</strong> {order.productName}
          </p>
          <p style={{ margin: "0 0 8px" }}>
            <strong>Store:</strong> {order.store}
          </p>
          <p style={{ margin: "0 0 8px" }}>
            <strong>Purchase amount:</strong> {price}
          </p>
          <p style={{ margin: "0 0 8px" }}>
            <strong>Delivery status:</strong> {order.status}
          </p>
          <p style={{ margin: 0 }}>
            <strong>Return eligibility:</strong>{" "}
            {order.returnDeadline
              ? `Eligible for a full refund through ${order.returnDeadline}`
              : "Eligible within 30 days of delivery"}
          </p>
        </div>

        {!canReturn ? (
          <>
            <p
              role="alert"
              style={{
                padding: "14px",
                borderRadius: "8px",
                backgroundColor: "#fef2f2",
                color: "#991b1b",
              }}
            >
              This order is not eligible for a return. Only delivered orders
              can be returned.
            </p>

            <button
              type="button"
              style={styles.outlineBtn}
              onClick={() => setCurrentView("orders")}
            >
              Back to My Orders
            </button>
          </>
        ) : (
          <>
            {isUpdatingExisting && (
              <div
                role="status"
                style={{
                  backgroundColor: "#eff6ff",
                  border: "1px solid #bfdbfe",
                  color: "#1e40af",
                  padding: "12px 14px",
                  borderRadius: "8px",
                  fontSize: "14px",
                  marginBottom: "18px",
                }}
              >
                Updating existing return request (
                <strong>{order.returnReference}</strong>). Selecting a new
                method will update your return slip without creating a
                duplicate request.
              </div>
            )}

            <h3
              style={{
                fontSize: "18px",
                marginBottom: "16px",
              }}
            >
              Choose a return method
            </h3>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "14px",
                marginBottom: "22px",
              }}
            >
              <label
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                  padding: "16px",
                  borderRadius: "8px",
                  border:
                    selectedReturnMethod === "drop-off"
                      ? "2px solid #fab633"
                      : "1px solid #cbd5e1",
                  backgroundColor:
                    selectedReturnMethod === "drop-off"
                      ? "#fffbeb"
                      : "#ffffff",
                  cursor: "pointer",
                }}
              >
                <input
                  type="radio"
                  name="returnMethod"
                  value="drop-off"
                  checked={selectedReturnMethod === "drop-off"}
                  onChange={() => setSelectedReturnMethod("drop-off")}
                  style={{ marginTop: "3px" }}
                />
                <div>
                  <div
                    style={{
                      fontWeight: "700",
                      fontSize: "15px",
                    }}
                  >
                    Drop-off at local store
                  </div>
                  <div
                    style={{
                      fontSize: "14px",
                      color: "#475569",
                      marginTop: "6px",
                    }}
                  >
                    Bring your item and return slip to any participating{" "}
                    {order.store} location for an immediate refund.
                  </div>
                </div>
              </label>

              <label
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                  padding: "16px",
                  borderRadius: "8px",
                  border:
                    selectedReturnMethod === "pickup"
                      ? "2px solid #fab633"
                      : "1px solid #cbd5e1",
                  backgroundColor:
                    selectedReturnMethod === "pickup"
                      ? "#fffbeb"
                      : "#ffffff",
                  cursor: "pointer",
                }}
              >
                <input
                  type="radio"
                  name="returnMethod"
                  value="pickup"
                  checked={selectedReturnMethod === "pickup"}
                  onChange={() => setSelectedReturnMethod("pickup")}
                  style={{ marginTop: "3px" }}
                />
                <div>
                  <div
                    style={{
                      fontWeight: "700",
                      fontSize: "15px",
                    }}
                  >
                    Carrier Pickup
                  </div>
                  <div
                    style={{
                      fontSize: "14px",
                      color: "#475569",
                      marginTop: "6px",
                    }}
                  >
                    Schedule a courier pickup from your address using a
                    prepaid return slip.
                  </div>
                </div>
              </label>
            </div>

            {/* High-visibility explanation of the next step */}
            <div
              style={{
                backgroundColor: "#f1f5f9",
                borderLeft: "4px solid #fab633",
                padding: "14px 16px",
                borderRadius: "6px",
                fontSize: "15px",
                fontWeight: "600",
                color: "#1e293b",
                marginBottom: "24px",
              }}
            >
              A printable return slip will be provided after selecting a return
              method and continuing.
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <button
                type="button"
                style={styles.yellowBtn}
                onClick={handleConfirmReturn}
              >
                Continue to Return Slip
              </button>

              <button
                type="button"
                style={styles.grayBtn}
                onClick={() =>
                  setCurrentView(
                    isUpdatingExisting ? "returnConfirm" : "orders"
                  )
                }
              >
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}