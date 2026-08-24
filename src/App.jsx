import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import RestaurantsPage from "./pages/RestaurantsPage";
import OrderPage from "./pages/OrderPage";

const AdminPanel = lazy(() => import("./pages/AdminPanel"));

function App() {
  return (
    <div className="app">
      <Navbar />

      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/restaurants" element={<RestaurantsPage />} />

          <Route
            path="/order"
            element={
              <ProtectedRoute>
                <OrderPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <Suspense fallback={<div className="loading">Loading Admin Panel...</div>}>
                <AdminPanel />
              </Suspense>
            }
          />

          <Route
            path="*"
            element={
              <section className="page">
                <h2>404 - Page Not Found</h2>
                <p>The requested page does not exist.</p>
              </section>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;