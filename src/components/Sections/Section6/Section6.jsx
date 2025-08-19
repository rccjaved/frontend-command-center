import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import vector4 from '../../../assets/images/Vector4.png';
import vector5 from '../../../assets/images/Vector5.png';
import vector8 from '../../../assets/images/Vector8.png';
export default function Section6({ onClick }) {
  const recoveryChartRef = useRef();
  const rewardChartRef = useRef();
  const rejectionsChartRef = useRef();
  const [data, setData] = useState(null);
  const lastData = useRef(null);

  useEffect(() => {
    let intervalId;

    const fetchData = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_BASE_URL}teams/team-workforce`);
        const json = await res.json();
        const isSame =
          lastData.current &&
          JSON.stringify(lastData.current) === JSON.stringify(json);

        if (!isSame) {
          setData(json);
          lastData.current = json;
        }
      } catch (err) {
        console.error("API fetch error:", err);
      }
    };



    fetchData();
    intervalId = setInterval(fetchData, 5000);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!data) return;

    const recoveryData = Array.from({ length: 6 }, (_, i) => ({
      x: i,
      y: data.recoveryCount * 10 + Math.floor(Math.random() * 10),
    }));

    const rewardData = Array.from({ length: 6 }, (_, i) => ({
      x: i,
      y: data.reworkCount * 15 + Math.floor(Math.random() * 10),
    }));

    const rejectionsData = Array.from({ length: 6 }, (_, i) => ({
      x: i,
      y: data.rejectionCount * 12 + Math.floor(Math.random() * 10),
    }));

    // replace your existing createChart with this:
const createChart = (ref, chartData, color) => {
  const svg = d3.select(ref.current);
  svg.selectAll("*").remove();

  // size from element attributes (fallbacks)
  const width = +svg.attr("width") || 80;
  const height = +svg.attr("height") || 30;
  const pad = 4;

  // make svg scalable & allow overflow for end dot
  svg
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("preserveAspectRatio", "xMidYMid meet")
    .style("overflow", "visible");

  // defend against identical min/max (causes flat line)
  let yMin = d3.min(chartData, d => d.y);
  let yMax = d3.max(chartData, d => d.y);
  if (yMin === yMax) {
    // give a small padding so line has vertical range
    yMin = yMin - 1;
    yMax = yMax + 1;
  } else {
    // add a little breathing room
    const padY = (yMax - yMin) * 0.12;
    yMin -= padY;
    yMax += padY;
  }

  const xScale = d3.scaleLinear()
    .domain([0, chartData.length - 1])
    .range([pad, width - pad]);

  const yScale = d3.scaleLinear()
    .domain([yMin, yMax])
    .range([height - pad, pad]);

  // smoother curve that's good for small sparklines
  const line = d3.line()
    .x(d => xScale(d.x))
    .y(d => yScale(d.y))
    .curve(d3.curveCatmullRom.alpha(0.5));

  // draw path
  const path = svg.append("path")
    .datum(chartData)
    .attr("d", line)
    .attr("fill", "none")
    .attr("stroke", color)
    .attr("stroke-width", 2.6)
    .attr("stroke-linecap", "round")
    .attr("stroke-linejoin", "round");

  // simple draw animation (optional but nice)
  try {
    const totalLength = path.node().getTotalLength();
    path
      .attr("stroke-dasharray", `${totalLength} ${totalLength}`)
      .attr("stroke-dashoffset", totalLength)
      .transition()
      .duration(700)
      .ease(d3.easeCubicOut)
      .attr("stroke-dashoffset", 0);
  } catch (e) { /* some browsers may throw on getTotalLength for very small paths; ignore */ }

  // small dots for all points (subtle)
  svg.selectAll(".dot")
    .data(chartData)
    .enter()
    .append("circle")
      .attr("class", "dot")
      .attr("cx", d => xScale(d.x))
      .attr("cy", d => yScale(d.y))
      .attr("r", 1.6)
      .attr("fill", color)
      .attr("opacity", 0.95);

  // big final dot (like your image)
  const last = chartData[chartData.length - 1];
  svg.append("circle")
    .attr("cx", xScale(last.x))
    .attr("cy", yScale(last.y))
    .attr("r", 4.2)               // larger end dot
    .attr("fill", color)
    .attr("stroke", "#fff")       // white border like your example
    .attr("stroke-width", 1.2);
};


    createChart(recoveryChartRef, recoveryData, "#22c55e");
    createChart(rewardChartRef, rewardData, "#8b5cf6");
    createChart(rejectionsChartRef, rejectionsData, "#f59e0b");

  }, [data]);

  const formatNumber = (val) => {
    const n = Number(val ?? 0);
    if (Number.isNaN(n)) return String(val ?? 0);
    return n.toLocaleString('en-US');
  };

  return (
    <div id="section6" onClick={onClick}>
      <div className="medical-workforce-container">
        <div className="header">
          <h2 className="title">Medical Workforce</h2>
        </div>
        <div className="team-count-section">
          <span className="team-count-label">Team count</span>
          <span className="team-count-value">{formatNumber(data?.totalTeams ?? 128)}</span>
        </div>

        <div className="cards-grid">
          <div className="metric-card recovery-card">
            <div className="card-header">
              <span className="metric-label">Recovery</span>
              <span className="percentage positive">+5.7%</span>
            </div>
            <div className="metric-value">{data?.recoveryCount ?? "0"}</div>
            <div className="chart-container">
              <svg ref={recoveryChartRef} width="80" height="30" />
              {/* <img src={vector4} width="80" height="30" /> */}

            </div>
          </div>

          <div className="metric-card rejections-card">
            <div className="card-header">
              <span className="metric-label">Rejections</span>
              <span className="percentage negative">+12%</span>
            </div>
            <div className="metric-value">{formatNumber(data?.recoveryCount ?? 0)}</div>
            <div className="chart-container">
              <svg ref={rejectionsChartRef} width="80" height="30" />
              {/* <img src={vector8} width="80" height="30" /> */}
            </div>
          </div>

          <div className="metric-card reward-card">
            <div className="card-header">
              <span className="metric-label">Rework</span>
              <span className="percentage reward">18%</span>
            </div>
            <div className="metric-value">{formatNumber(data?.reworkCount ?? 0)}</div>
            <div className="chart-container">
              <svg ref={rewardChartRef} width="80" height="30" />
              {/* <img src={vector5} width="80" height="30" /> */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
