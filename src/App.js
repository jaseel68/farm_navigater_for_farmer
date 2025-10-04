import React, { useState } from "react";
import HomePage from "./components/HomePage";
import GameSimulator from "./components/GameSimulator";
import GlobeViewer from "./components/GlobeViewer";
import Navbar from "./components/Navbar";

function App() {
  const [view, setView] = useState("home"); // "home" | "game" | "globe"

  return (
    <>
      <Navbar onNavigate={(v) => setView(v)} />

      {view === "home" && <HomePage onStartGame={() => setView("game")} />}
      {view === "game" && <GameSimulator onBack={() => setView("home")} />}
      {view === "globe" && <GlobeViewer onBack={() => setView("home")} />}
    </>
  );
}

export default App;
