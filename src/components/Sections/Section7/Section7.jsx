import React, { useState, useEffect, useRef } from 'react';


export default function Section7({ onClick }) {
  const [data, setData] = useState([
    { category: "Automatic", value: 85.2, color: "#583aeeff" },
    { category: "Manual", value: 40.8, color: "#583aeeff" }
  ]);
  const [ascValue, setAscValue] = useState("80,2 %");
  const lastData = useRef({ data: null, ascValue: null });

  useEffect(() => {
    let intervalId; 

    const fetchMedicalCareData = async () => {
      try {
        // Replace with your actual API endpoint
        const response = await fetch(`${import.meta.env.VITE_BASE_URL}cases/system-events`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const apiData = await response.json();
        
        // Transform API data to match your UI structure
        // Adjust this based on your actual API response structure
        const automaticItem = apiData.breakdown?.find(item => item.category === "Automatic");
        const manualItem = apiData.breakdown?.find(item => item.category === "Manual");
        
        const transformedData = [
          {
            category: "Automatic",
            value: automaticItem ? automaticItem.pct : 0,
            color: "#583aeeff"
          },
          {
            category: "Manual", 
            value: manualItem ? manualItem.pct : 0,
            color: "#583aeeff"
          }
        ];
        const ascVal = apiData.ascPercentage ? `${apiData.ascPercentage} %` : "0 %";

        const isSame =
          lastData.current.data &&
          JSON.stringify(lastData.current.data) === JSON.stringify(transformedData) &&
          lastData.current.ascValue === ascVal;

        if (!isSame) {
          setData(transformedData);
          setAscValue(ascVal);
          lastData.current = { data: transformedData, ascValue: ascVal };
        }
        
      } catch (error) {
        console.error('Error fetching medical care data:', error);
        // Keep the default hardcoded data on error
        setData([
          { category: "Automatic", value: 0, color: "#583aeeff" },
          { category: "Manual", value: 0, color: "#583aeeff" }
        ]);
        setAscValue("0 %");
      }
    };

    fetchMedicalCareData();
    intervalId = setInterval(fetchMedicalCareData, 5000);

    return () => clearInterval(intervalId);
  }, []);

    return (
    <div id="section7" onClick={onClick}>
      {/* Header */}
      <div className="rejection-header">
        <h2 className="section-title">Medical Care Unit</h2>
        <div className="header-divider" />
        <div className="rejection-summary">
          <h2 className="summary-title">
            ASC Automatic
            <br />
            <span>System capacity</span>
          </h2>
          <span className="rejection-value">{ascValue}</span>
        </div>
          <div className="header-divider" />
      </div>

      {/* Items */}
      <div className="rejection-items">
        {data.map((item, i) => (
          <div key={i} className="rejection-item">
            <span className="item-label">
              {item.category.split(" ").map((w, j) => (
                <span key={j} className="label-word">{w}</span>
              ))}
            </span>
            <div className="progress-bar-container">
              <div className="progress-bar-background">
                <div
                  className="progress-bar-fill"
                  style={{
                    width: `${item.value}%`,
                    background:
                      item.color === "#583aeeff"
                        ? "linear-gradient(90deg, #6B47F5 0%, #3E298F 100%)"
                        : item.color,
                  }}
                >
                  <span className="progress-percentage">
                    {item.value}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}