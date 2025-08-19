import React, { useState, useEffect } from 'react';
import mapImage from '../../../assets/images/samaap.svg';
import dotIcon from '../../../assets/icons/dots.svg';

export default function Section5() {
  const [hoveredOffice, setHoveredOffice] = useState(null);
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data from API
  useEffect(() => {
    const fetchOffices = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_BASE_URL}regions/regions-offices`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Saudi Arabia bounds
        const SA_BOUNDS = {
          north: 22.2,
          south: 16.0,
          east: 55.7,
          west: 34.5
        };

        // Flatten the offices from all regions, filter by KSA bounds, and convert coordinates to map positions
        const allOffices = data.regions.flatMap(region => 
          region.offices
            .filter(office => {
              const lat = parseFloat(office.lat);
              const lng = parseFloat(office.lng);
              return lat >= SA_BOUNDS.south && lat <= SA_BOUNDS.north && lng >= SA_BOUNDS.west && lng <= SA_BOUNDS.east;
            })
            .map(office => ({
              ...office,
              regionName: region.name,
              regionCode: region.iso_code,
              mapPosition: convertLatLngToMapPosition(
                parseFloat(office.lat), 
                parseFloat(office.lng)
              )
            }))
        );

        setOffices(allOffices);
      } catch (err) {
        console.error('Error fetching offices:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOffices();
  }, []);

  // Convert latitude/longitude to map position percentages
  // This is a simplified conversion - you may need to adjust based on your map's projection
  const convertLatLngToMapPosition = (lat, lng) => {
    // Saudi Arabia approximate bounds
    const SA_BOUNDS = {
      north: 32.2,
      south: 16.0,
      east: 55.7,
      west: 34.5
    };

    // Calculate position as percentage
    const leftPercent = ((lng - SA_BOUNDS.west) / (SA_BOUNDS.east - SA_BOUNDS.west)) * 100;
    const topPercent = ((SA_BOUNDS.north - lat) / (SA_BOUNDS.north - SA_BOUNDS.south)) * 100;

    // Clamp values between 0 and 100
    return {
      left: Math.max(0, Math.min(100, leftPercent)) + '%',
      top: Math.max(0, Math.min(100, topPercent)) + '%'
    };
  };

  // Fallback to hardcoded cities if API fails or no data
  const fallbackCities = [
    { name: 'Tabuk', top: '15%', left: '25%' },      // Top left (northwest)
    { name: 'Medina', top: '35%', left: '22%' },     // West central
    { name: 'Jeddah', top: '55%', left: '15%' },     // West coast
    { name: 'Makkah', top: '62%', left: '20%' },     // Near Jeddah
    { name: 'Riyadh', top: '45%', left: '55%' },     // Central
    { name: 'Dammam', top: '38%', left: '85%' },     // East coast
    { name: 'Khobar', top: '42%', left: '88%' },     // East coast (near Dammam)
    { name: 'Abha', top: '80%', left: '45%' },       // Southwest mountains
    { name: 'Khamis Mushait', top: '82%', left: '48%' }, // Near Abha
    { name: 'Najran', top: '88%', left: '60%' },     // Far south
    { name: 'Al Bahah', top: '70%', left: '28%' },   // Southwest
  ];

  if (loading) {
    return (
      <div id="section5" className="section5-container">
        <div className="loading">Loading offices...</div>
      </div>
    );
  }

  if (error) {
    console.warn('API Error, falling back to hardcoded data:', error);
    // Fall back to original hardcoded data
    return (
      <div id="section5" className="section5-container">
        <div className="map-wrapper">
          <img src={mapImage} alt="Map of Saudi Arabia" className="map-image" />

          {fallbackCities.map((city, index) => (
            <div
              key={index}
              className="city-dot"
              style={{ top: city.top, left: city.left }}
              onMouseEnter={() => setHoveredOffice(city.name)}
              onMouseLeave={() => setHoveredOffice(null)}
            >
              {/* <img src={dotIcon} alt="Dot" className="dot-icon" /> */}
              {hoveredOffice === city.name && (
                <div className="tooltip">{city.name}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div id="section5" className="section5-container">
      <div className="map-wrapper">
        {/* <img src={mapImage} alt="Map of Saudi Arabia" className="map-image" /> */}

        {offices.map((office) => (
          <div
            key={office.id}
            className="city-dot"
            style={{ 
              top: office.mapPosition.top, 
              left: office.mapPosition.left 
            }}
            onMouseEnter={() => setHoveredOffice(office)}
            onMouseLeave={() => setHoveredOffice(null)}
          >
            {/* <img src={dotIcon} alt="Dot" className="dot-icon" /> */}
            {hoveredOffice && hoveredOffice.id === office.id && (
              <div className="tooltip">
                <strong>{office.name}</strong>
                <br />
                <small>{office.address}</small>
                <br />
                <small>{office.regionName}</small>
              </div>
            )}
          </div>
        ))}

        {/* Show fallback cities if no offices from API */}
        {offices.length === 0 && fallbackCities.map((city, index) => (
          <div
            key={`fallback-${index}`}
            className="city-dot"
            style={{ top: city.top, left: city.left }}
            onMouseEnter={() => setHoveredOffice(city.name)}
            onMouseLeave={() => setHoveredOffice(null)}
          >
            {/* <img src={dotIcon} alt="Dot" className="dot-icon" /> */}
            {hoveredOffice === city.name && (
              <div className="tooltip">{city.name}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}