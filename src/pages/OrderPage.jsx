import { useState } from "react";

function OrderPage() {
  const [selectedRestaurant, setSelectedRestaurant] = useState("Spice Hub");
  const [itemName, setItemName] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [deliveryAddress, setDeliveryAddress] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    alert(
      `Order created: ${quantity} x ${itemName || "item"} from ${selectedRestaurant}`
    );
  };

  return (
    <section className="page">
      <h2>Place Your Order</h2>

      <form onSubmit={handleSubmit} className="order-form">
        <label>
          Selected Restaurant
          <select
            value={selectedRestaurant}
            onChange={(e) => setSelectedRestaurant(e.target.value)}
          >
            <option value="Spice Hub">Spice Hub</option>
            <option value="Pizza Palace">Pizza Palace</option>
            <option value="Burger House">Burger House</option>
          </select>
        </label>

        <label>
          Item Name
          <input
            type="text"
            placeholder="e.g. Paneer Pizza"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
          />
        </label>

        <label>
          Quantity
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          />
        </label>

        <label>
          Delivery Address
          <textarea
            placeholder="Enter delivery address"
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
          />
        </label>

        <button type="submit" className="button">
          Place Order
        </button>
      </form>

      <div className="order-preview">
        <h3>Live Order Preview</h3>
        <p><strong>Restaurant:</strong> {selectedRestaurant}</p>
        <p><strong>Item:</strong> {itemName || "Not entered yet"}</p>
        <p><strong>Quantity:</strong> {quantity}</p>
        <p>
          <strong>Address:</strong>{" "}
          {deliveryAddress || "Not entered yet"}
        </p>
      </div>
    </section>
  );
}

export default OrderPage;