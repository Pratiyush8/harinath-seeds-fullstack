import { createContext, useContext, useState } from "react";
import { api } from "../api/client.js";

const AuthContext = createContext(null);
const TOKEN_KEY = "hs-admin-token";
const USER_KEY = "hs-admin-user";

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || null);
  const [admin, setAdmin] = useState(readStoredUser);

  async function login(email, password, role) {
    const res = await api.adminLogin(email, password, role);
    setToken(res.token);
    setAdmin(res.user);
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
  }

  function logout() {
    setToken(null);
    setAdmin(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  const isSuperAdmin = admin?.role === "super_admin";
  const isStaffAdmin = admin?.role === "staff_admin";

  return (
    <AuthContext.Provider value={{ token, admin, isAdmin: !!token, isSuperAdmin, isStaffAdmin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
