import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { customer, login, logout } = useAuth();

  return (
    <header className="header">
      <div className="brand">
        <h1>QuickBite</h1>
        <p>Food Ordering System</p>
      </div>

      <nav className="navbar">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/restaurants">Restaurants</NavLink>
        <NavLink to="/order">Order</NavLink>
        <NavLink to="/admin">Admin</NavLink>

        {customer ? (
          <button className="nav-button" onClick={logout}>
            Logout
          </button>
        ) : (
          <button className="nav-button" onClick={login}>
            Login
          </button>
        )}
      </nav>

      {customer && (
        <p className="logged-in">
          Logged in as: <strong>{customer.name}</strong>
        </p>
      )}
    </header>
  );
}

export default Navbar;