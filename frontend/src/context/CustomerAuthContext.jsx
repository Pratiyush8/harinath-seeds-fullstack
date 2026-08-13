import { createContext, useContext, useState } from "react";
import { api } from "../api/client.js";

const CustomerAuthContext = createContext(null);
const TOKEN_KEY = "hs-customer-token";
const USER_KEY = "hs-customer-user";

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function CustomerAuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || null);
  const [user, setUser] = useState(readStoredUser);

  function persist(res) {
    setToken(res.token);
    setUser(res.user);
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
  }

  async function login(email, password) {
    const res = await api.customerLogin(email, password);
    persist(res);
  }

  async function register(payload) {
    const res = await api.register(payload);
    persist(res);
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  return (
    <CustomerAuthContext.Provider value={{ token, user, isCustomer: !!token, login, register, logout }}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  return useContext(CustomerAuthContext);
}
