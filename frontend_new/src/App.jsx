import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import MoodInput from "./pages/MoodInput";
import Dashboard from "./pages/Dashboard";
import Activity from "./pages/Activity";
import Insights from "./pages/Insights";
import MiniGames from "./pages/MiniGames";

import "./styles/styles.css";

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />

      <main className="page-main">
        <Routes>
          <Route path="/" element={<MoodInput />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/activity" element={<Activity userId={1} />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/mini-games" element={<MiniGames />} />
        </Routes>
      </main>
    </div>
  );
}