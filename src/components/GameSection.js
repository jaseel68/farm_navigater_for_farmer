import React, { useState } from "react";
import "./GameSection.css";

function GameSection() {
  const [water, setWater] = useState(50);
  const [cropHealth, setCropHealth] = useState(70);

  const irrigate = () => {
    if (water > 0) {
      setCropHealth(cropHealth + 10);
      setWater(water - 10);
    }
  };

  return (
    <div className="game-container">
      <h1>🌾 Sustainable Farming Simulation</h1>
      <p>Manage your resources wisely!</p>

      <div className="stats">
        <p>💧 Water: {water}</p>
        <p>🌱 Crop Health: {cropHealth}</p>
      </div>

      <button onClick={irrigate}>Irrigate 🌊</button>

      {cropHealth >= 100 && <h2>🎉 Congratulations! You grew healthy crops!</h2>}
    </div>
  );
}

export default GameSection;
