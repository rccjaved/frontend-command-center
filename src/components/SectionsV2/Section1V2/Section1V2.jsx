import './Section1V2.css';

export default function Section1V2({ backgroundImage, onBack, alert }) {
  if (!alert) return null;

  const typeClass = String(alert.type || '').toLowerCase();

  return (
    <div 
      id="section1"
      className="section1-v2"
      style={{ cursor: 'pointer', backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined }}
      onClick={onBack}
    >
      <h2>Alerts &amp; Notifications</h2>

      <div className={`detailed-notification-card animated-notification ${typeClass}`}>
        {/* thin accent inside card */}
        <div className="left-accent" />

        <div className="notification-header">
          <div className="notification-content">
            <span className={`notification-priority ${typeClass}`}>{alert.priority}</span>
            <span className="notification-message">{alert.title}</span>
          </div>

          <span className="notification-time">{alert.time}</span>
        </div>

        <div className="notification-details">
          <p>{alert.message}</p>
        </div>
      </div>
    </div>
  );
}
