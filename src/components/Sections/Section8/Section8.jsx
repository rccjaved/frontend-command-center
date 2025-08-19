import { useEffect, useState, useRef } from 'react';
import axios from 'axios';

export default function Section8({ onClick }) {
  const [pendingData, setPendingData] = useState({
    totalPending: 0,
    firstTime: 0,
    repeat: 0,
  });
  const lastPendingData = useRef(null);

  useEffect(() => {
    let intervalId;

    const fetchPendingData = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_BASE_URL}cases/pending_events`);
        const newData = response.data;
        const isSame =
          lastPendingData.current &&
          JSON.stringify(lastPendingData.current) === JSON.stringify(newData);

        if (!isSame) {
          setPendingData(newData);
          lastPendingData.current = newData;
        }
      } catch (error) {
        console.error('Error fetching pending request data:', error);
      }
    };

    fetchPendingData();
    intervalId = setInterval(fetchPendingData, 5000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div id="section8" onClick={onClick}>
      <h2>Pending Request</h2>
      <div className="request-dashboard">
        <div className="current-requests-header">
          <h3 >Total Pending</h3>
          <h3 className="total_pending">{`${pendingData.totalPending} %`}</h3>
        </div>
        <div className="volume-cards">
          <div><div className="volume-card level1">
            <div className="volume-number">{pendingData.firstTime}</div>
          </div>
            <div className="volume-label">1st time <br /> pending count</div>
          </div>

          <div>
            <div className="volume-card level2">
              <div className="volume-number">{pendingData.repeat}</div>
            </div>
            <div className="volume-label">More than <br /> once pending</div>
          </div>

        </div>
      </div>

      {/* <div className="volume-section">
        <div className="volume-labels">
          <div className="volume-label">1st time pending count</div>
          <div className="volume-label">More then once pending</div>
        </div>
      </div> */}
    </div>
  );
}
