import { useEffect, useState } from 'react';
import '../../assets/css/Dashboard.css';
import glassEffect from '../../assets/images/glasseffect.svg';
import logo from '../../assets/icons/logo.svg';
import logoline from '../../assets/icons/logoline.svg';
import Section1 from '../Sections/Section1/Section1';
import Section1V2 from '../SectionsV2/Section1V2/Section1V2';
import Section2 from '../Sections/Section2/Section2';
import Section2V2 from '../SectionsV2/Section2V2/Section2V2';
import Section3 from '../Sections/Section3/Section3';
import Section3V2 from '../SectionsV2/Section3V2/Section3V2';
import Section4 from '../Sections/Section4/Section4';
import Section4V2 from '../SectionsV2/Section4V2/Section4V2';
import Section5 from '../Sections/Section5/Section5';
import Section6 from '../Sections/Section6/Section6';
import Section6V2 from '../SectionsV2/Section6V2/Section6V2';
import Section7 from '../Sections/Section7/Section7';
import Section7V2 from '../SectionsV2/Section7V2/Section7V2';
import Section8 from '../Sections/Section8/Section8';
import Section8V2 from '../SectionsV2/Section8V2/Section8V2';

export default function Dashboard() {
  const [currentDateTime, setCurrentDateTime] = useState(''); 
  const [showSection1V2, setShowSection1V2] = useState(false);
  const [showSection2V2, setShowSection2V2] = useState(false);
  const [showSection3V2, setShowSection3V2] = useState(false);
  const [showSection4V2, setShowSection4V2] = useState(false);
  const [showSection6V2, setShowSection6V2] = useState(false);
  const [showSection7V2, setShowSection7V2] = useState(false);
  const [showSection8V2, setShowSection8V2] = useState(false);
  
const [selectedAlert, setSelectedAlert] = useState(null); // ✅ track selected alert
  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      };
      setCurrentDateTime(now.toLocaleString(undefined, options));
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSection1Click = (alert) => {
    setSelectedAlert(alert); // ✅ store alert
    setShowSection1V2(true);
  };

  const handleBackToSection1 = () => {
    setSelectedAlert(null); // optional: clear on back
    setShowSection1V2(false);
  };

const handleSection2Click = () => {
  setShowSection2V2(true);
};

  const handleBackToSection2 = () => {
    setShowSection2V2(false);
  };

  const handleSection3Click = () => {
  setShowSection3V2(true);
};

  const handleBackToSection3 = () => {
    setShowSection3V2(false);
  };

    const handleSection4Click = () => {
  setShowSection4V2(true);
};

  const handleBackToSection4 = () => {
    setShowSection4V2(false);
  };

    const handleSection6Click = () => {
  setShowSection6V2(true);
};

  const handleBackToSection6 = () => {
    setShowSection6V2(false);
  };

      const handleSection7Click = () => {
  setShowSection7V2(true);
};

  const handleBackToSection7 = () => {
    setShowSection7V2(false);
  };

        const handleSection8Click = () => {
  setShowSection8V2(true);
};

  const handleBackToSection8 = () => {
    setShowSection8V2(false);
  };



  return (
    <div className="dashboard">
      {/* 🔷 Top Left Logo & Time */}
      {<div className="dashboard-header">
        <img src={logo} alt="Logo" className="logo" />
        <img src={logoline} alt="Logo Line" className="logo-line" />
        <div className="header-text">
          <span className="command-center-text">
            COMMAND CENTER
          </span>
          <div className="live-indicator">
            <span className="live-text">
              LIVE
            </span>
            <span className="live-dot"></span>
            <span className="datetime-text">
              {currentDateTime}
            </span>
          </div>
        </div>
      </div> }
        {/* 🔶 Dashboard Sections */}
      {showSection1V2 ? (
        <Section1V2 
          id="section1"
          backgroundImage={glassEffect} 
          alert={selectedAlert} // ✅ pass selected alert here
          onBack={handleBackToSection1}
        />
      ) : (
        <Section1 
          id="section1"
          backgroundImage={glassEffect} 
          onClick={handleSection1Click}
        />
      )}
   {showSection2V2 ? (
  <Section2V2 
    id="section2"
    backgroundImage={glassEffect} 
    onBack={handleBackToSection2}
  />
) : (
  <Section2 
    id="section2"
    backgroundImage={glassEffect} 
    onClick={handleSection2Click}
  />
)}
   {showSection3V2 ? (
  <Section3V2 
    id="section3"
    backgroundImage={glassEffect} 
    onBack={handleBackToSection3}
  />
) : (
  <Section3 
    id="section3"
    backgroundImage={glassEffect} 
    onClick={handleSection3Click}
  />
)}
   {showSection4V2 ? (
  <Section4V2 
    id="section4"
    backgroundImage={glassEffect} 
    onBack={handleBackToSection4}
  />
) : (
  <Section4 
    id="section4"
    backgroundImage={glassEffect} 
    onClick={handleSection4Click}
  />
)}
      <Section5 id="section5" backgroundImage={glassEffect} />

         {showSection6V2 ? (
  <Section6V2 
    id="section6"
    backgroundImage={glassEffect} 
    onBack={handleBackToSection6}
  />
) : (
  <Section6 
    id="section6"
    backgroundImage={glassEffect} 
    onClick={handleSection6Click}
  />
)}
         {showSection7V2 ? (
  <Section7V2 
    id="section7"
    backgroundImage={glassEffect} 
    onBack={handleBackToSection7}
  />
) : (
  <Section7 
    id="section7"
    backgroundImage={glassEffect} 
    onClick={handleSection7Click}
  />
)}

         {showSection8V2 ? (
  <Section8V2 
    id="section8"
    backgroundImage={glassEffect} 
    onBack={handleBackToSection8}
  />
) : (
  <Section8 
    id="section8"
    backgroundImage={glassEffect} 
    onClick={handleSection8Click}
  />
)}
    </div>
  );
}