import React from "react";
import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">
      <div className="logo">🌍 NASA FARM NAVIGATORS</div>
      <ul className="nav-links">
        <li><a href="#home">HOME</a></li>
        <li><a href="#globe">GLOBE</a></li>
        <li><a href="#quiz">QUIZ</a></li>
        <li><a href="#weather">WEATHER CHECKER</a></li>
        <li><a href="#reports">RESEARCH AND REPORTS</a></li>
      </ul>
    </nav>
  );
}

export default Navbar;
