import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);

  const login = () => {
    setCustomer({
      id: "CUST001",
      name: "QuickBite Customer",
      email: "customer@quickbite.com",
    });
    setToken("demo-token-123");
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ customer, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}