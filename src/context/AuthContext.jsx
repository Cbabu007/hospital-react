import React, { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();
const AUTH_SESSION_KEY = "isLoggedInSession";

export function AuthProvider({ children }) {

  const [user, setUser] = useState(null);

  useEffect(() => {
    const hasActiveSession = sessionStorage.getItem(AUTH_SESSION_KEY) === "true";

    if (!hasActiveSession) {
      return;
    }

    const storedUser = JSON.parse(localStorage.getItem("signedInUser"));
    if (storedUser?.username) {
      setUser(storedUser);
    }
  }, []);

  const getUsers = () =>
    JSON.parse(localStorage.getItem("users") || "[]");

  const setUsers = (users) =>
    localStorage.setItem("users", JSON.stringify(users));

  const signup = (newUser) => {
    let users = getUsers();
    const preparedUser = {
      ...newUser,
      name: String(newUser.name || "").trim(),
      mobile: String(newUser.mobile || "").trim(),
      email: String(newUser.email || "").trim(),
      username: String(newUser.username || "").trim(),
      password: String(newUser.password || ""),
    };

    if (users.some((u) => u.username === preparedUser.username)) {
      return { success: false, message: "Username already exists" };
    }

    users.push(preparedUser);
    setUsers(users);
    localStorage.setItem("lastRegisteredUser", JSON.stringify(preparedUser));

    return { success: true };
  };

  const login = (username, password) => {

    if (username === "Admin123" && password === "Admin123") {
      const adminUser = { username: "Admin123", role: "admin" };
      localStorage.setItem("signedInUser", JSON.stringify(adminUser));
      sessionStorage.setItem(AUTH_SESSION_KEY, "true");
      setUser(adminUser);
      return { success: true, role: "admin" };
    }

    const users = getUsers();
    const foundUser = users.find(
      (u) => u.username === username && u.password === password
    );

    if (foundUser) {
      const normalUser = { ...foundUser, role: "user" };
      localStorage.setItem("signedInUser", JSON.stringify(normalUser));
      sessionStorage.setItem(AUTH_SESSION_KEY, "true");
      setUser(normalUser);
      return { success: true, role: "user" };
    }

    return { success: false };
  };

  const logout = () => {
    localStorage.removeItem("signedInUser");
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}