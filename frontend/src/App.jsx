import React from "react";
import Dashboard from "./pages/Dashboard.jsx";
import Header from "./components/Header.jsx";

export default function App() {
  return (
    <div className="min-h-screen bg-fog text-ink">
      <Header />
      <main className="mx-auto max-w-6xl px-4 pb-16">
        <Dashboard />
      </main>
    </div>
  );
}
