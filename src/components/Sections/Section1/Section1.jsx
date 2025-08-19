import { useEffect, useRef, useState } from 'react';
import axios from 'axios';

export default function Section1({ onClick }) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const lastAlerts = useRef(null); 
  useEffect(() => {
    let intervalId;

    const fetchAlerts = async () => {
      try {
        // Example direct call inside a component
        const response = await axios.get(`${import.meta.env.VITE_BASE_URL}alerts/alerts-summary`);

        console.log("API Response:", response.data);

        if (response.data && Array.isArray(response.data.breakdown)) {
          const parsedAlerts = response.data.breakdown.map((item, index) => ({
            id: index, // unique key (since no unique id is provided)
            type: item.severityName.toLowerCase(),
            priority: item.severityName,
            message: item.message,
            time: item.time,
            title: item.title,
            count: item.count,
            details: `There are ${item.count} alert(s): ${item.message}`
          }));

          // Compare with lastAlerts
          const isSame =
            lastAlerts.current &&
            JSON.stringify(lastAlerts.current) === JSON.stringify(parsedAlerts);

          if (!isSame) {
            setAlerts(parsedAlerts);
            lastAlerts.current = parsedAlerts;
          }
        } else {
          console.error("Invalid API response format");
        }
      } catch (error) {
        console.error("Failed to fetch alerts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
    intervalId = setInterval(fetchAlerts, 5000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div id="section1">
      <h2>Alerts & Notifications</h2>
      {loading ? (
        <p>Loading alerts...</p>
      ) : alerts.length === 0 ? (
        <p>No alerts found.</p>
      ) : (
        <div className="notifications-container">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`notification-item ${alert.type}`}
              onClick={() => onClick(alert)}
            >
              <div className="notification-content">
                <span className="notification-priority">{alert.priority}</span>
                <span className="notification-message">{alert.title}</span>
              </div>
              <span className="notification-time">{alert.time}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
