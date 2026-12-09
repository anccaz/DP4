import { styles } from "../styles/styles";

export default function ReturnConfirmation({
  order,
  onChangeReturnMethod,
  setCurrentView,
}) {
  if (!order?.returnInitiated) {
    return (
      <div>
        <h1 style={styles.pageHeading}>Return Not Found</h1>
        <p>No return request was found.</p>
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

  const returnReference =
    order.returnReference || `RET-${order.id}`;

  const method = order.returnMethod || "Store Drop-off";
  const isPickup = method === "Courier Pickup";

  const requestedDate = order.returnRequestedAt
    ? new Date(order.returnRequestedAt).toLocaleDateString()
    : "Not available";

  const refundAmount =
    typeof order.totalPaid === "number"
      ? `$${order.totalPaid.toFixed(2)}`
      : "your original payment amount";

  return (
    <div>
      <span style={styles.subLabel}>Returns & Refunds</span>
      <h1 style={styles.pageHeading}>Return Slip Ready</h1>

      <div style={{ ...styles.card, maxWidth: "680px" }}>
        <div
          role="status"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            color: "#15803d",
            fontSize: "18px",
            fontWeight: "700",
            marginBottom: "12px",
          }}
        >
          <span aria-hidden="true">✓</span>
          <span>Return slip generated for Order {order.id}</span>
        </div>

        <p
          style={{
            fontSize: "15px",
            color: "#475569",
            marginBottom: "24px",
          }}
        >
          Your return slip is ready below. Print this slip or keep the
          reference number handy to complete your return.
        </p>

        {/* Printable Return Slip Box */}
        <div
          style={{
            border: "2px dashed #94a3b8",
            borderRadius: "10px",
            padding: "24px",
            backgroundColor: "#f8fafc",
            marginBottom: "24px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontWeight: "800",
              letterSpacing: "2px",
              fontSize: "16px",
              marginBottom: "4px",
            }}
          >
            SHOPPING HUB
          </div>

          <h2
            style={{
              fontSize: "20px",
              margin: "4px 0 16px",
            }}
          >
            Printable Return Slip
          </h2>

          {/* Simulated Barcode */}
          <div
            aria-hidden="true"
            style={{
              width: "220px",
              height: "48px",
              margin: "0 auto 12px auto",
              background:
                "repeating-linear-gradient(90deg, #000, #000 3px, #fff 3px, #fff 6px, #000 6px, #000 10px, #fff 10px, #fff 12px)",
            }}
          />

          <div
            style={{
              backgroundColor: "#fff",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              padding: "14px",
              marginBottom: "20px",
            }}
          >
            <p
              style={{
                fontSize: "13px",
                color: "#64748b",
                margin: "0 0 6px",
              }}
            >
              Return Reference
            </p>

            <strong
              style={{
                fontSize: "18px",
                fontFamily: "monospace",
                letterSpacing: "1px",
                overflowWrap: "anywhere",
              }}
            >
              {returnReference}
            </strong>
          </div>

          <div
            style={{
              textAlign: "left",
              lineHeight: "1.8",
              fontSize: "15px",
            }}
          >
            <p style={{ margin: "0 0 4px" }}>
              <strong>Order Number:</strong> {order.id}
            </p>

            <p style={{ margin: "0 0 4px" }}>
              <strong>Product:</strong> {order.productName}
            </p>

            <p style={{ margin: "0 0 4px" }}>
              <strong>Store:</strong> {order.store}
            </p>

            <p style={{ margin: "0 0 4px" }}>
              <strong>Return Method:</strong> {method}
            </p>

            <p style={{ margin: "0 0 4px" }}>
              <strong>Requested:</strong> {requestedDate}
            </p>

            <p style={{ margin: 0 }}>
              <strong>Return Status:</strong> Return Slip Ready
            </p>
          </div>
        </div>

        {/* Method-Specific Next Steps */}
        <div
          style={{
            backgroundColor: "#f8fafc",
            border: "1px solid #cbd5e1",
            borderRadius: "10px",
            padding: "20px",
            marginBottom: "24px",
          }}
        >
          <h3
            style={{
              fontSize: "17px",
              fontWeight: "700",
              margin: "0 0 12px",
              color: "#1e293b",
            }}
          >
            Next Steps for {isPickup ? "Carrier Pickup" : "Local Store Drop-off"}
          </h3>

          {isPickup ? (
            <ol
              style={{
                margin: 0,
                paddingLeft: "20px",
                fontSize: "14px",
                color: "#334155",
                lineHeight: "1.7",
              }}
            >
              <li style={{ marginBottom: "8px" }}>
                <strong>When to print:</strong> Print this return slip right
                away before sealing your package.
              </li>
              <li style={{ marginBottom: "8px" }}>
                <strong>What to do with it:</strong> Pack your{" "}
                <strong>{order.productName}</strong> securely in a shipping
                box, tape this slip clearly to the outside of the package, and
                leave it at your front door before <strong>8:00 AM</strong> on
                the next business day
                {order.returnDeadline
                  ? ` (no later than ${order.returnDeadline})`
                  : ""}
                .
              </li>
              <li>
                <strong>Pickup &amp; refund details:</strong> Carrier pickup has
                been automatically scheduled for your address on file—no
                separate phone call or arrangement is needed. Your refund of{" "}
                <strong>{refundAmount}</strong> will be issued to your original
                payment method within 3–5 business days after the courier scans
                the slip.
              </li>
            </ol>
          ) : (
            <ol
              style={{
                margin: 0,
                paddingLeft: "20px",
                fontSize: "14px",
                color: "#334155",
                lineHeight: "1.7",
              }}
            >
              <li style={{ marginBottom: "8px" }}>
                <strong>When to print:</strong> Print this return slip before
                visiting the store, or keep this screen open on your phone or
                tablet.
              </li>
              <li style={{ marginBottom: "8px" }}>
                <strong>What to do with it:</strong> Bring your{" "}
                <strong>{order.productName}</strong> along with this return slip
                to the returns counter at any participating{" "}
                <strong>{order.store}</strong> location
                {order.returnDeadline
                  ? ` by ${order.returnDeadline}`
                  : ""}
                .
              </li>
              <li>
                <strong>Pickup &amp; refund details:</strong> No carrier pickup
                arrangement is needed. Once an associate scans your return slip
                at the counter, your refund of <strong>{refundAmount}</strong>{" "}
                will be processed immediately to your original payment method.
              </li>
            </ol>
          )}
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
            onClick={() => window.print()}
          >
            Print Return Slip
          </button>

          {onChangeReturnMethod && (
            <button
              type="button"
              style={styles.outlineBtn}
              onClick={onChangeReturnMethod}
            >
              Change Return Method
            </button>
          )}

          <button
            type="button"
            style={styles.grayBtn}
            onClick={() => setCurrentView("orders")}
          >
            Back to My Orders
          </button>
        </div>
      </div>
    </div>
  );
}