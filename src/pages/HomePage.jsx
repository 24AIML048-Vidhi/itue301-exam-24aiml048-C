import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function HomePage() {
  const { customer, login } = useAuth();

  return (
    <section className="page">
      <h2>Welcome to QuickBite</h2>
      <p>Order delicious food from your favorite restaurants.</p>

      {!customer ? (
        <div>
          <p className="hint">
            Please login to access the protected Order page.
          </p>
          <button className="button" onClick={login}>
            Login as Customer
          </button>
        </div>
      ) : (
        <div>
          <p className="success">
            Welcome, {customer.name}! You can now place an order.
          </p>
          <Link className="button" to="/order">
            Go to Order
          </Link>
        </div>
      )}
    </section>
  );
}

export default HomePage;