import React, { createContext, useContext, useState } from "react";
import { login as loginApi } from "../api/auth";
import { getProfile } from "../api/profile";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [username, setUsername] = useState(localStorage.getItem("username"));
  const [displayName, setDisplayName] = useState(
    localStorage.getItem("displayName")
  );

  const login = async (user, password) => {
    const data = await loginApi(user, password);

    localStorage.setItem("token", data.token);
    localStorage.setItem("username", data.username);

    setToken(data.token);
    setUsername(data.username);

    const profile = await getProfile();

    localStorage.setItem("displayName", profile.displayName);
    setDisplayName(profile.displayName);

    return data;
  };

  const updateDisplayName = (name) => {
    localStorage.setItem("displayName", name);
    setDisplayName(name);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("displayName");

    setToken(null);
    setUsername(null);
    setDisplayName(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        username,
        displayName,
        updateDisplayName,
        isAuthenticated: !!token,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);