function AdminPanel() {
  return (
    <section className="page">
      <h2>Admin Panel</h2>
      <p>This page is lazy-loaded using React.lazy and Suspense.</p>

      <div className="admin-box">
        <p><strong>Total Restaurants:</strong> 3</p>
        <p><strong>Active Orders:</strong> 5</p>
        <p><strong>Customers:</strong> 25</p>
      </div>
    </section>
  );
}

export default AdminPanel;