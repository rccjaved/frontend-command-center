import React, { useState, useEffect, useRef } from 'react';
export default function Section2({  onClick }) {
  const [data, setData] = useState([
    { category: "Policy Grounds", value: 74.2, color: "#583aeeff" },
    { category: "Medical Grounds", value: 26.5, color: "#583aeeff" }
  ]);
  const [totalCount, setTotalCount] = useState(153);
  const lastData = useRef({ data: null, totalCount: null });

  useEffect(() => {
    let intervalId;

    const fetchRejectedCases = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_BASE_URL}cases/rejected-cases`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const apiData = await response.json();
        
        // Transform API data to match your UI structure
        // Always ensure both Policy Grounds and Medical Grounds are shown
        const policyItem = apiData.breakdown.find(item => item.category === "Policy");
        const medicalItem = apiData.breakdown.find(item => item.category === "Medical");
        
        const transformedData = [
          {
            category: "Policy Grounds",
            value: policyItem ? policyItem.pct : 0,
            color: "#583aeeff"
          },
          {
            category: "Medical Grounds", 
            value: medicalItem ? medicalItem.pct : 0,
            color: "#583aeeff"
          }
        ];
        // Only update if changed
        const isSame =
          lastData.current.data &&
          JSON.stringify(lastData.current.data) === JSON.stringify(transformedData) &&
          lastData.current.totalCount === apiData.totalRejected;

        if (!isSame) {
          setData(transformedData);
          setTotalCount(apiData.totalRejected);
          lastData.current = { data: transformedData, totalCount: apiData.totalRejected };
        }
      } catch (error) {
        console.error('Error fetching rejected cases:', error);
        // Keep the default hardcoded data on error
      }
    };

    fetchRejectedCases();
    intervalId = setInterval(fetchRejectedCases, 5000);

    return () => clearInterval(intervalId);
  }, []);
  return (
    <div id="section2" onClick={() => onClick()}>
      <div className="rejection-header">
        <h2>Rejections</h2>
        {/* <div className="header-separator" /> */}
        <div className="total-count">
          <h2 className="total-count-label">Total Count</h2>
          <span className="rejection-value">{totalCount}</span>
        </div>
        {/* <div className="header-separator" /> */}
      </div>
      <div className="rejection-items">
        {data.map((item, index) => {
          // Split label into two lines: first word and the rest
          const [firstWord, ...restWords] = item.category.split(' ');
          return (
            <div key={index} className="rejection-item" id={`rejection-item-${index}`}>
              <span className="item-label">
                <span className="item-label-word">{firstWord}</span>
                <br />
                <span className="item-label-word">{restWords.join(' ')}</span>
              </span>
              <div className="progress-bar-container">
                <div className="progress-bar-background">
                  <div 
                    className="progress-bar-fill"
                    style={{ 
                      width: `${item.value}%`, 
                      background: item.color === "#583aeeff"
                        ? "linear-gradient(90deg, #6B47F5 0%, #3E298F 100%)"
                        : item.color
                    }}
                  >
                    <span className="progress-percentage">{item.value}%</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}