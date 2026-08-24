import { useEffect, useState } from "react";
import RestaurantCard from "../components/RestaurantCard";

const API_URL = "http://localhost:5000/api/v1/restaurants";

function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(API_URL)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Failed to fetch restaurants");
        }
        return result;
      })
      .then((result) => {
        setRestaurants(result.restaurants || []);
        setError("");
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Unable to load restaurants");
        setLoading(false);
      });
  }, []);

  const filteredRestaurants = restaurants.filter((restaurant) => {
    const query = search.toLowerCase().trim();
    return (
      restaurant.name.toLowerCase().includes(query) ||
      restaurant.cuisine.toLowerCase().includes(query)
    );
  });

  return (
    <section className="page">
      <h2>Restaurants</h2>
      <p>Restaurants are loaded from the QuickBite Express API.</p>

      <input
        className="search-input"
        type="text"
        placeholder="Search by restaurant name or cuisine..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading && <p className="loading-text">Loading restaurants...</p>}

      {!loading && error && (
        <p className="error-message">Error: {error}</p>
      )}

      {!loading && !error && filteredRestaurants.length === 0 && (
        <p className="empty-message">No restaurants found.</p>
      )}

      {!loading && !error && filteredRestaurants.length > 0 && (
        <div className="restaurant-list">
          {filteredRestaurants.map((restaurant) => (
            <RestaurantCard
              key={restaurant._id}
              name={restaurant.name}
              cuisine={restaurant.cuisine}
              rating={restaurant.rating}
              isOpen={restaurant.isOpen}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default RestaurantsPage;
