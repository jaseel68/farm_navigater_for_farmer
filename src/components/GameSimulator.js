// src/components/GameSimulator.js
import React, { useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "./GameSimulator.css";

// Location selector
const LocationSelector = ({ setCoordinates }) => {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setCoordinates({ lat, lon: lng });
    },
  });
  return null;
};

// ------------------ CROP RPG PUZZLE ------------------
const CropRPG = ({ cropType, weatherData, onComplete, onBack }) => {
  const rows = 3;
  const cols = 3;

  // Each crop has HP (0-100)
  const [farm, setFarm] = useState(
    Array(rows).fill(null).map(() =>
      Array(cols).fill({ stage: "seed", hp: 50 })
    )
  );

  const [energy, setEnergy] = useState(3); // moves per turn
  const [score, setScore] = useState(0);

  // Apply action to all crops
  const handleAction = (action) => {
    if (energy <= 0) return alert("No energy left! End turn or finish farm.");

    const newFarm = farm.map((row) =>
      row.map((crop) => {
        let hp = crop.hp;

        // Adjust HP based on weather
        if (action === "irrigate") {
          hp += weatherData.rainfall < 5 ? 15 : 5;
        }
        if (action === "fertilize") {
          hp += 10;
        }
        if (action === "shade") {
          hp += weatherData.temperature > 28 ? 15 : 5;
        }

        // Cap HP
        if (hp > 100) hp = 100;
        if (hp < 0) hp = 0;

        // Determine stage
        let stage = crop.stage;
        if (hp >= 80) stage = "healthy";
        else if (hp >= 50) stage = "growing";
        else if (hp >= 20) stage = "seed";
        else stage = "wilted";

        return { stage, hp };
      })
    );

    setFarm(newFarm);
    setEnergy((prev) => prev - 1);
    updateScore(newFarm);
  };

  const updateScore = (newFarm) => {
    const totalHP = newFarm.flat().reduce((sum, crop) => sum + crop.hp, 0);
    const maxHP = newFarm.length * newFarm[0].length * 100;
    setScore(Math.round((totalHP / maxHP) * 100));
  };

  const finishFarm = () => onComplete(score);

  const resetEnergy = () => setEnergy(3);

  return (
    <div className="farm-puzzle">
      <h2>🌱 Crop Growth RPG: {cropType}</h2>
      <p>
        Weather: Temp {weatherData.temperature}°C, Rain {weatherData.rainfall}mm, Solar {weatherData.solar} kWh/m²
      </p>
      <p>💯 Sustainability Score: {score}</p>
      <p>⚡ Energy left: {energy}</p>

      <div className="farm-grid">
        {farm.map((row, rIdx) => (
          <div className="farm-row" key={rIdx}>
            {row.map((crop, cIdx) => (
              <div key={cIdx} className={`farm-cell ${crop.stage}`}>
                <p>{crop.stage}</p>
                <p>HP: {crop.hp}</p>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="input-box">
        <button onClick={() => handleAction("irrigate")}>💧 Irrigate All</button>
        <button onClick={() => handleAction("fertilize")}>🧪 Fertilize All</button>
        <button onClick={() => handleAction("shade")}>🌤️ Shade All</button>
        <button onClick={resetEnergy}>🔄 Reset Energy</button>
      </div>

      <button className="complete-btn" onClick={finishFarm}>
        ✅ Finish Farm
      </button>
      <button className="back-btn" onClick={onBack}>
        ⬅ Back to Results
      </button>
    </div>
  );
};

// ------------------ MAIN SIMULATOR ------------------
const GameSimulator = ({ onBack }) => {
  const [coordinates, setCoordinates] = useState(null);
  const [crop, setCrop] = useState("Rice");
  const [month, setMonth] = useState("January");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState("simulation"); // simulation | puzzle
  const [sustainabilityScore, setSustainabilityScore] = useState(null);

  const apiKey = "c86c0717235cd03c224fa336cbe07f68";

  const cropData = {
    Rice: { idealTemp: 25, idealRain: 10 },
    Wheat: { idealTemp: 18, idealRain: 4 },
    Maize: { idealTemp: 22, idealRain: 6 },
  };

  const simulateGame = async () => {
    if (!coordinates) return alert("Please select a location on the map");
    setLoading(true);
    setResult(null);

    try {
      const { lat, lon } = coordinates;
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
      );
      const weatherData = await weatherRes.json();

      const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const nasaUrl = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,PRECTOT,ALLSKY_SFC_SW_DWN&community=AG&longitude=${lon}&latitude=${lat}&start=${today}&end=${today}&format=JSON`;

      const nasaRes = await fetch(nasaUrl);
      const nasaData = await nasaRes.json();

      const t2m = nasaData?.properties?.parameter?.T2M
        ? Object.values(nasaData.properties.parameter.T2M)[0]
        : null;
      const prectot = nasaData?.properties?.parameter?.PRECTOT
        ? Object.values(nasaData.properties.parameter.PRECTOT)[0]
        : null;
      const solar = nasaData?.properties?.parameter?.ALLSKY_SFC_SW_DWN
        ? Object.values(nasaData.properties.parameter.ALLSKY_SFC_SW_DWN)[0]
        : null;

      const ideal = cropData[crop];
      let irrigation = "Medium";
      let fertilizer = "Moderate";
      let advice = "Average growing condition.";

      if (t2m && prectot) {
        if (prectot < ideal.idealRain / 2) irrigation = "High";
        else if (prectot > ideal.idealRain * 1.5) irrigation = "Low";

        if (t2m > ideal.idealTemp + 3) fertilizer = "High";
        else if (t2m < ideal.idealTemp - 3) fertilizer = "Low";

        if (solar > 7 && prectot > 5) advice = "🌱 Excellent growing conditions!";
        else if (solar < 3 || prectot < 2) advice = "⚠️ Dry or low-light conditions!";
      }

      setResult({
        crop,
        city: weatherData.name,
        temperature: t2m,
        rainfall: prectot,
        solar,
        irrigation,
        fertilizer,
        advice,
      });
    } catch (err) {
      console.error(err);
      alert("Something went wrong!");
    }

    setLoading(false);
  };

  return (
    <div className="simulator-wrapper">
      <video autoPlay loop muted className="simulator-video-bg">
        <source src="/space3.mp4" type="video/mp4" />
      </video>
      <div className="simulator-overlay">
        {stage === "simulation" && (
          <div className="game-container">
            <h2>🛰️ NASA Farm Simulation</h2>
            <p>Click on the map to select your farm location</p>

            <div className="map-box">
              <MapContainer
                center={[20.5937, 78.9629]}
                zoom={5}
                style={{ height: "380px", borderRadius: "16px" }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                />
                <LocationSelector setCoordinates={setCoordinates} />
                {coordinates && <Marker position={[coordinates.lat, coordinates.lon]} />}
              </MapContainer>
            </div>

            <p className="coord">
              {coordinates
                ? `Selected: ${coordinates.lat.toFixed(2)}, ${coordinates.lon.toFixed(2)}`
                : "📍 Click on the map to choose location"}
            </p>

            <div className="input-box">
              <select value={crop} onChange={(e) => setCrop(e.target.value)}>
                <option>Rice</option>
                <option>Wheat</option>
                <option>Maize</option>
              </select>

              <select value={month} onChange={(e) => setMonth(e.target.value)}>
                {[
                  "January","February","March","April","May","June",
                  "July","August","September","October","November","December",
                ].map((m) => (<option key={m}>{m}</option>))}
              </select>

              <button onClick={simulateGame} disabled={loading}>
                {loading ? "Fetching NASA Data..." : "Simulate"}
              </button>
            </div>

            {result && (
              <div className="result-box">
                <h3>📊 Farming Recommendation</h3>
                <p>🌾 Crop: <strong>{result.crop}</strong></p>
                <p>🌡️ Temperature: <strong>{result.temperature ?? "--"}°C</strong></p>
                <p>🌧️ Rainfall: <strong>{result.rainfall ?? "--"} mm</strong></p>
                <p>☀️ Solar Radiation: <strong>{result.solar ?? "--"} kWh/m²</strong></p>
                <p>💧 Irrigation Needed: <strong>{result.irrigation}</strong></p>
                <p>🧪 Fertilizer Requirement: <strong>{result.fertilizer}</strong></p>
                <p>🌤️ Advice: {result.advice}</p>

                <button className="next-btn" onClick={() => setStage("puzzle")}>
                  ⏭ Next
                </button>
              </div>
            )}

            <button className="back-btn" onClick={onBack}>
              ⬅ Back to Home
            </button>
          </div>
        )}

        {stage === "puzzle" && result && (
          <CropRPG
            cropType={result.crop}
            weatherData={result}
            onComplete={(score) => setSustainabilityScore(score)}
            onBack={() => setStage("simulation")}
          />
        )}

        {sustainabilityScore !== null && (
          <div className="result-box">
            <h3>🏆 Final Sustainability Score: {sustainabilityScore}</h3>
            <button onClick={onBack}>⬅ Back to Home</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GameSimulator;
