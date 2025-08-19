import React, { useState } from 'react';
import mapImage from '../../../assets/images/samap.svg';
import dotIcon from '../../../assets/icons/dots.svg';

export default function Section5() {
  const [hoveredCity, setHoveredCity] = useState(null);

  // Responsive city positions using percentages
  const cities = [
    { name: 'Riyadh', top: '20%', left: '52%' },
    { name: 'Jeddah', top: '28%', left: '24%' },
    { name: 'Dammam', top: '24%', left: '40%' },
    { name: 'Makkah', top: '44%', left: '46%' },
    { name: 'Medina', top: '36%', left: '28%' },
    { name: 'Khobar', top: '32%', left: '42%' },
  ];

  return (
    <div id="section5" className="section5-container">
      <div className="map-wrapper">
        <img src={mapImage} alt="Map of Saudi Arabia" className="map-image" />

        {cities.map((city, index) => (
          <div
            key={index}
            className="city-dot"
            style={{ top: city.top, left: city.left }}
            onMouseEnter={() => setHoveredCity(city.name)}
            onMouseLeave={() => setHoveredCity(null)}
          >
            <img src={dotIcon} alt="Dot" className="dot-icon" />
            {hoveredCity === city.name && (
              <div className="tooltip">{city.name}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
