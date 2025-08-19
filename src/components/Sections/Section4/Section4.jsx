// JSX FILE - Fixed version
import React, { useEffect, useState, useRef } from "react"; // Added useRef import
import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";
import axios from "axios";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function Section4({ onClick }) {
  const [kpiData, setKpiData] = useState({
    totalReviewed: 0,
    rt10Pct: 0,
    rt60Pct: 0
  });
  const lastKpiData = useRef(null);

  useEffect(() => {
    let intervalId;

    const fetchKpiData = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_BASE_URL}cases/get-cases`);
        const data = response.data;
        const newKpiData = {
          totalReviewed: data.totalReviewed || 0,
          rt10Pct: data.kpis?.rt10Pct || 0,
          rt60Pct: data.kpis?.rt60Pct || 0
        };
        const isSame =
          lastKpiData.current &&
          JSON.stringify(lastKpiData.current) === JSON.stringify(newKpiData);

        if (!isSame) {
          setKpiData(newKpiData);
          lastKpiData.current = newKpiData;
        }
      } catch (error) {
        console.error('Error fetching KPI data:', error);
      }
    };

    fetchKpiData();
    intervalId = setInterval(fetchKpiData, 5000);

    return () => clearInterval(intervalId);
  }, []);

  const createChartData = (percentage) => ({
    labels: [],
    datasets: [
      {
        data: [percentage, 100 - percentage],
        backgroundColor: [
          "#6B47F5", // Purple color matching your amCharts color
          "#E6E6E6" // Light transparent background
        ],
        borderWidth: 0,
        cutout: "60%",
        circumference: 180,
        rotation: 270,
        borderRadius: 5, // Rounded corners
      }
    ]
  });

  const options = {
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false }
    },
    maintainAspectRatio: false,
    responsive: true
  };

  const formatNumber = (num) => {
    return num.toLocaleString();
  };

  return (
    <div id="section4" onClick={onClick}>
      <h2>Total Reviewed</h2>
      <h6>{formatNumber(kpiData.totalReviewed)}</h6>
      

      <div className="chart-container">
        <div className="chart-item">
          <p className="chart-label">RT in 10 Minutes</p>
          <div className="chart-wrapper">
            <Doughnut
              data={createChartData(kpiData.rt10Pct)}
              options={options}
            />
            <span className="chart-center-text">{kpiData.rt10Pct}%</span>
          </div>
        </div>

        <div className="chart-item">
          <p className="chart-label">RT in 60 Minutes</p>
          <div className="chart-wrapper">
            <Doughnut
              data={createChartData(kpiData.rt60Pct)}
              options={options}
            />
            <span className="chart-center-text">{kpiData.rt60Pct}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}