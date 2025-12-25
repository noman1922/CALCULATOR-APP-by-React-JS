import React, { useState, useMemo } from "react";
import "./Calculator.css";

const PaymentMethods = ["Card", "bKash", "Nagad", "Mobile Banking"];

const Plans = [
  {
    id: "oneTime",
    title: "One-time Payment",
    subtitle: "Pay once, use forever",
    price: "$299",
    badge: null,
  },
  {
    id: "yearly",
    title: "Yearly Subscription",
    subtitle: "Billed at $99 per month, cancel anytime",
    price: "$99 per month",
    badge: "BEST VALUE",
  },
];

function formatExpression(expr) {
  return expr
    .replace(/\*/g, " × ")
    .replace(/\//g, " ÷ ")
    .replace(/\+/g, " + ")
    .replace(/-/g, " − ");
}

function evalSafe(expr) {
  // Very basic, for demo only. Supports + - * / and decimals.
  // Removes leading zeros, trims spaces, and disallows letters.
  const cleaned = expr.replace(/[^0-9+\-*/.]/g, "");
  try {
    // eslint-disable-next-line no-eval
    const result = eval(cleaned);
    if (result === undefined || result === null || Number.isNaN(result)) return "Error";
    return Number.isFinite(result) ? result : "Error";
  } catch {
    return "Error";
  }
}

export default function App() {
  const [screen, setScreen] = useState("calc"); // calc | paywall | processing | success | result
  const [display, setDisplay] = useState("0");
  const [expr, setExpr] = useState(""); // raw expression for result reveal
  const [paymentMethod, setPaymentMethod] = useState("Card");
  const [selectedPlan, setSelectedPlan] = useState("oneTime");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("12/25");
  const [cardCvc, setCardCvc] = useState("");
  const [result, setResult] = useState(null);

  const prettyExpr = useMemo(() => formatExpression(expr || display), [expr, display]);

  // Calculator button handlers
  const pressDigit = (d) => {
    setDisplay((prev) => (prev === "0" ? String(d) : prev + String(d)));
  };
  const pressDot = () => {
    setDisplay((prev) => (prev.includes(".") ? prev : prev + "."));
  };
  const pressOp = (op) => {
    setDisplay((prev) => {
      if (prev === "0" && op !== "-") return "0" + op;
      return prev + op;
    });
  };
  const pressClear = () => {
    setDisplay("0");
    setExpr("");
    setResult(null);
  };
  const pressEquals = () => {
    // Store expression and route to paywall
    setExpr(display);
    setScreen("paywall");
  };

  const choosePlan = (id) => setSelectedPlan(id);

  const startPayment = () => {
    // Accept anything as "valid" for demo
    setScreen("processing");
    setTimeout(() => setScreen("success"), 1500);
  };

  const confirmSuccess = () => {
    const r = evalSafe(expr);
    setResult(r);
    setScreen("result");
  };

  const calculateAgain = () => {
    setDisplay("0");
    setExpr("");
    setResult(null);
    setCardNumber("");
    setCardExpiry("12/25");
    setCardCvc("");
    setPaymentMethod("Card");
    setSelectedPlan("oneTime");
    setScreen("calc");
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">Calculator</div>
      </header>

      {screen === "calc" && (
        <div className="calc-wrap">
          <div className="display" aria-label="display">{display}</div>

          <div className="keypad">
            <button className="key fn" onClick={pressClear}>C</button>
            <button className="key fn" onClick={() => pressOp("%")}>%</button>
            <button className="key fn" onClick={() => pressOp("/")}>÷</button>
            <button className="key op" onClick={() => pressOp("+")}>+</button>

            <button className="key" onClick={() => pressDigit(7)}>7</button>
            <button className="key" onClick={() => pressDigit(8)}>8</button>
            <button className="key" onClick={() => pressDigit(9)}>9</button>
            <button className="key op" onClick={() => pressOp("*")}>×</button>

            <button className="key" onClick={() => pressDigit(4)}>4</button>
            <button className="key" onClick={() => pressDigit(5)}>5</button>
            <button className="key" onClick={() => pressDigit(6)}>6</button>
            <button className="key op" onClick={() => pressOp("-")}>−</button>

            <button className="key" onClick={() => pressDigit(1)}>1</button>
            <button className="key" onClick={() => pressDigit(2)}>2</button>
            <button className="key" onClick={() => pressDigit(3)}>3</button>
            <button className="key equals" onClick={pressEquals}>=</button>

            <button className="key zero" onClick={() => pressDigit(0)}>0</button>
            <button className="key" onClick={pressDot}>.</button>
          </div>
        </div>
      )}

      {screen === "paywall" && (
        <div className="paywall">
          <h2 className="section-title">Unlock results</h2>
          <p className="section-sub">
            Choose your plan to see the calculation result
          </p>

          <div className="payment-method">
            <div className="label">Payment method</div>
            <div className="method-row">
              <select
                className="select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                {PaymentMethods.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              {paymentMethod === "Card" && (
                <span className="card-meta">Visa ending in 4242 • Expires {cardExpiry} • (Default)</span>
              )}
            </div>

            {paymentMethod === "Card" && (
              <div className="card-grid">
                <div className="field">
                  <label>Card number</label>
                  <input
                    placeholder="4242 4242 4242 4242"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Expiry</label>
                  <input
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>CVC</label>
                  <input
                    placeholder="123"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                  />
                </div>
              </div>
            )}

            {(paymentMethod === "bKash" || paymentMethod === "Nagad" || paymentMethod === "Mobile Banking") && (
              <div className="mobile-note">
                Enter your mobile wallet reference or ID (any value is accepted for demo).
                <div className="field">
                  <label>Reference</label>
                  <input placeholder="e.g., TXN-123456" />
                </div>
              </div>
            )}
          </div>

          <div className="plans">
            {Plans.map((p) => (
              <div
                key={p.id}
                className={`plan-card ${selectedPlan === p.id ? "selected" : ""}`}
                onClick={() => choosePlan(p.id)}
              >
                {p.badge && <div className="badge">{p.badge}</div>}
                <div className="plan-title">{p.title}</div>
                <div className="plan-sub">{p.subtitle}</div>
                <div className="plan-price">{p.price}</div>
                <button className="choose-btn" onClick={startPayment}>
                  Choose plan
                </button>
              </div>
            ))}
          </div>

          <div className="expr-preview">
            <div className="hint">You are unlocking:</div>
            <div className="expr-line">{prettyExpr}</div>
          </div>
        </div>
      )}

      {screen === "processing" && (
        <div className="processing">
          <div className="loader-ring" />
          <h3>Processing payment</h3>
          <p>Securely processing your payment...</p>
          <div className="dots">
            <span className="dot" />
            <span className="dot" />
            <span className="dot" />
          </div>
        </div>
      )}

      {screen === "success" && (
        <div className="success">
          <div className="checkmark">✓</div>
          <h2>Payment successful!</h2>
          <p>You now have lifetime access to calculator results!</p>
          <div className="confirm-row">
            <span className="confirm-badge">✓ Transaction confirmed</span>
          </div>
          <button className="primary" onClick={confirmSuccess}>Show result</button>
        </div>
      )}

      {screen === "result" && (
        <div className="result-screen">
          <div className="result-card">
            <div className="result-header">Your result</div>
            <div className="expr-big">{prettyExpr}</div>
            <div className="result-value">{String(result)}</div>
            <div className="thanks">
              Thank you for your purchase! <span className="receipt">🧾</span>
            </div>
          </div>
          <button className="primary" onClick={calculateAgain}>Calculate again</button>
        </div>
      )}

      <footer className="footer">
        Developed by Abdullah Al Noman Khan, CSE, IUBAT
      </footer>
    </div>
  );
}
