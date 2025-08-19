import { useEffect, useRef, useState } from 'react';
import axios from 'axios';

export default function Section3({ onClick }) {
  const [currentData, setCurrentData] = useState({
    totalCurrent: 0,
    level1: 0,
    level2: 0,
  });
  const lastCurrentData = useRef(null);

  useEffect(() => {
    let intervalId;

    const fetchCurrentRequests = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_BASE_URL}cases/current-requests`);
        const data = response.data;

        const level1 = data.byLevel.find(l => l.level === 1)?.count || 0;
        const level2 = data.byLevel.find(l => l.level === 2)?.count || 0;

        const newData = {
          totalCurrent: data.totalCurrent || 0,
          level1,
          level2,
        };

        const isSame =
          lastCurrentData.current &&
          JSON.stringify(lastCurrentData.current) === JSON.stringify(newData);

        if (!isSame) {
          setCurrentData(newData);
          lastCurrentData.current = newData;
        }
      } catch (error) {
        console.error('Error fetching current request data:', error);
      }
    };

    fetchCurrentRequests();
    intervalId = setInterval(fetchCurrentRequests, 5000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div id="section3" onClick={onClick}>
      <h2>Current Request</h2>
      <div className="request-dashboard">
        <div className="current-requests-header horizontal-text-center">
          <h3>Current Requests</h3>
          <span className="request-count">{currentData.totalCurrent}</span>
        </div>

        <div className="volume-section">
          {/* <div className="volume-labels">
            <div className="volume-label">Level 1 volume</div>
            <div className="volume-label">Level 2 volume</div>
          </div> */}
          <div className="volume-cards">
            <div>
              <div className="volume-label">Level 1 volume</div>
              <div className="volume-card level1">
                <div className="volume-number">{currentData.level1}</div>
              </div>
              
            </div>

            <div>
              <div className="volume-label">Level 2 volume</div>
              <div className="volume-card level2">
                <div className="volume-number">{currentData.level2}</div>
              </div>
              
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
