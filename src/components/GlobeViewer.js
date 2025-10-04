import React, { useRef, useEffect } from "react";
import Globe from "react-globe.gl";

const GlobeViewer = ({ onBack }) => {
  const globeEl = useRef();

  useEffect(() => {
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = true;
      globeEl.current.controls().autoRotateSpeed = 0.3;
    }
  }, []);

  return (
    <div style={{ width: "100%", height: "100vh", position: "relative" }}>
      <Globe
        ref={globeEl}
        globeImageUrl="https://eoimages.gsfc.nasa.gov/images/imagerecords/74000/74192/world.topo.bathy.200412.3x5400x2700.jpg"
        backgroundImageUrl="https://eoimages.gsfc.nasa.gov/images/imagerecords/74000/74192/world.clouds.200412.3x5400x2700.png"
        backgroundColor="black"
      />
      <button
        onClick={onBack}
        style={{
          position: "absolute",
          top: 20,
          left: 20,
          padding: "10px 20px",
          fontSize: "1rem",
          borderRadius: "10px",
          backgroundColor: "#00ffd5",
          color: "#003333",
          fontWeight: "700",
          cursor: "pointer",
          border: "none",
        }}
      >
        ⬅ Back
      </button>
    </div>
  );
};

export default GlobeViewer;
  