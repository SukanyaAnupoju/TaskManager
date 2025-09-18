import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

function App() {
  const token = localStorage.getItem("token");

  // Initialize theme from localStorage or default to 'dark'
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");

  // Apply the dark class to html element and store theme in localStorage
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <Routes>
      <Route path="/" element={token ? <Dashboard theme={theme} setTheme={setTheme} /> : <Navigate to="/login" />} />
      <Route path="/login" element={<Login theme={theme} setTheme={setTheme} />} />
      <Route path="/register" element={<Register theme={theme} setTheme={setTheme} />} />
      <Route path="/dashboard" element={<Dashboard theme={theme} setTheme={setTheme} />} />
    </Routes>
  );
}

export default App;
