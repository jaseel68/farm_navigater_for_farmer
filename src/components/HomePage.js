import React, { useState, useEffect } from "react";
import "./HomePage.css";
import Navbar from "./Navbar";

function HomePage({ onStartGame }) {
  const [weather, setWeather] = useState(null);
  const [nasaData, setNasaData] = useState(null);
  const [city, setCity] = useState("Kerala");
  const [coords, setCoords] = useState({ lat: 9.93, lon: 76.27 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const apiKey = "c86c0717235cd03c224fa336cbe07f68";

  useEffect(() => {
    fetchWeather(city);
  }, []);

  const fetchWeather = async (location) => {
    setLoading(true);
    setError(null);

    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${location}&units=metric&appid=${apiKey}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.cod === 200) {
        setWeather(data);
        if (data.coord) {
          setCoords({ lat: data.coord.lat, lon: data.coord.lon });
          await fetchNasaData(data.coord.lat, data.coord.lon);
        }
      } else {
        setError(data.message || "Failed to fetch weather data");
        setWeather(null);
        setNasaData(null);
      }
    } catch (err) {
      setError("Network error: Failed to fetch data");
      setWeather(null);
      setNasaData(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchNasaData = async (lat, lon) => {
    try {
      const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,PRECTOT,SOLAR&community=AG&longitude=${lon}&latitude=${lat}&start=${today}&end=${today}&format=JSON`;

      const res = await fetch(url);
      const data = await res.json();

      if (data && data.properties && data.properties.parameter) {
        setNasaData(data.properties.parameter);
      } else {
        setNasaData(null);
      }
    } catch {
      setNasaData(null);
    }
  };

  return (
    
    <div className="home-container">
      <div>
    <div className="home-container" id="home">
      <Navbar /> {/* Add Navbar here at the top inside the container */}
      <div className="overlay">
        <h1>🌌 NASA Farm Navigators</h1>
        <p>Explore NASA’s satellite data for sustainable farming 🌾</p>

        {/* Your existing inputs, buttons, weather, nasa data display, etc. */}
      </div>
    </div>

        <div className="location-input">
          <input
            type="text"
            placeholder="Enter location..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            disabled={loading}
          />
          <button onClick={() => fetchWeather(city)} disabled={loading}>
            {loading ? "Loading..." : "Get Data"}
          </button>
        </div>

        {error && <p className="error-message">⚠️ {error}</p>}

        {weather && weather.main && weather.weather ? (
          <div className="weather-box">
            <h3>📍 {weather.name}</h3>
            <p>🌡️ Temp: {weather.main.temp}°C</p>
            <p>💧 Humidity: {weather.main.humidity}%</p>
            <p>☁️ {weather.weather[0].description}</p>
          </div>
        ) : (
          !loading && <p>No weather data available.</p>
        )}

        {nasaData ? (
          <div className="weather-box">

            <h3>🛰️ NASA Satellite Data</h3>
            <p>
              🌞 Temperature (2m):{" "}
              {nasaData.T2M ? Object.values(nasaData.T2M)[0] : "--"} °C
            </p>
            <p>
              🌧️ Rainfall:{" "}
              {nasaData.PRECTOT ? Object.values(nasaData.PRECTOT)[0] : "--"} mm
            </p>
            <p>
              ☀️ Solar Radiation:{" "}
              {nasaData.SOLAR ? Object.values(nasaData.SOLAR)[0] : "--"} kWh/m²
            </p>    
          </div>
        ) : (
          !loading && <p>No NASA satellite data available.</p>
        )}

        <button className="start-btn" onClick={onStartGame} disabled={loading}>
          🚜 Start Farming Game
        </button>
      </div>
    </div>
  );
}

export default HomePage;
