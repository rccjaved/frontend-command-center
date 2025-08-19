// Section3V2.jsx
import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import './section3V2.css';

export default function Section3V2({ onBack }) {
  const chartRef = useRef();
  const uidRef = useRef(Math.random().toString(36).slice(2,9)); // unique suffix for this instance
  const [data, setData] = useState([
    { month: 1, level1: 1200, level2: 1400 },
    { month: 2, level1: 1300, level2: 1500 },
    { month: 3, level1: 1400, level2: 1600 },
    { month: 4, level1: 1200, level2: 1800 },
    { month: 5, level1: 1600, level2: 2400 },
    { month: 6, level1: 1400, level2: 2200 },
    { month: 7, level1: 900, level2: 1800 },
    { month: 8, level1: 1300, level2: 2100 },
    { month: 9, level1: 1100, level2: 1700 },
    { month: 10, level1: 1400, level2: 2100 },
    { month: 11, level1: 1200, level2: 1900 },
    { month: 12, level1: 1500, level2: 2100 },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCurrentRequestData = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_BASE_URL}cases/current-requests`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const apiData = await response.json();

        const transformedData = [];
        const level1Data = apiData.byLevel.find(level => level.level === 1);
        const level2Data = apiData.byLevel.find(level => level.level === 2);

        const scaleFactor = 200;
        for (let month = 1; month <= 12; month++) {
          const level1Count = level1Data ? (level1Data.monthly.find(m => m.month === month)?.count || 0) : 0;
          const level2Count = level2Data ? (level2Data.monthly.find(m => m.month === month)?.count || 0) : 0;

          transformedData.push({
            month: month,
            level1: level1Count * scaleFactor,
            level2: (level1Count + level2Count) * scaleFactor
          });
        }

        setData(transformedData);
      } catch (error) {
        console.error('Error fetching current request data:', error);
        const fallbackData = [];
        for (let month = 1; month <= 12; month++) fallbackData.push({ month, level1: 0, level2: 0 });
        setData(fallbackData);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentRequestData();
  }, []);

  useEffect(() => {
    if (!chartRef.current || loading) return;

    // cleanup
    d3.select(chartRef.current).selectAll("*").remove();

    const containerWidth = chartRef.current.clientWidth;
    const containerHeight = 250;
    const margin = { top: 20, right: 20, bottom: 40, left: 70 };

    const svg = d3.select(chartRef.current)
      .append("svg")
      .attr("width", containerWidth)
      .attr("height", containerHeight);

    const width = containerWidth - margin.left - margin.right;
    const height = containerHeight - margin.top - margin.bottom;

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const maxValue = d3.max(data, d => Math.max(d.level1, d.level2)) || 100;
    const yDomain = maxValue === 0 ? [0, 100] : [0, Math.ceil(maxValue * 1.1)];

    const xScale = d3.scaleLinear().domain([1, 12]).range([0, width]);
    const yScale = d3.scaleLinear().domain(yDomain).range([height, 0]);

    const curve = d3.curveBasis;
    const area1 = d3.area().x(d => xScale(d.month)).y0(height).y1(d => yScale(d.level1)).curve(curve);
    const area2 = d3.area().x(d => xScale(d.month)).y0(d => yScale(d.level1)).y1(d => yScale(d.level2)).curve(curve);
    const line1 = d3.line().x(d => xScale(d.month)).y(d => yScale(d.level1)).curve(curve);
    const line2 = d3.line().x(d => xScale(d.month)).y(d => yScale(d.level2)).curve(curve);

    const yTicks = yScale.ticks(5);

    // grid lines
    g.selectAll('.grid-line')
      .data(yTicks)
      .enter()
      .append('line')
      .attr('class', 'grid-line')
      .attr('x1', 0).attr('x2', width)
      .attr('y1', d => yScale(d)).attr('y2', d => yScale(d))
      .style('stroke', 'rgba(255, 255, 255, 0.56)')
      .style('stroke-dasharray', '3,3')
      .style('opacity', 0)
      .transition().duration(600).delay(100).style('opacity', 0.7);

    // unique gradient ids
    const uid = uidRef.current;
    const grad1Id = `gradient1-${uid}`;
    const grad2Id = `gradient2-${uid}`;

    const defs = svg.append("defs");

    const gradient1 = defs.append("linearGradient")
      .attr("id", grad1Id)
      .attr("x1", "0%").attr("y1", "0%")
      .attr("x2", "0%").attr("y2", "100%");
    gradient1.append("stop").attr("offset", "0%").style("stop-color", "#3730a3").style("stop-opacity", 0.4);
    gradient1.append("stop").attr("offset", "100%").style("stop-color", "#3730a3").style("stop-opacity", 0.4);

    const gradient2 = defs.append("linearGradient")
      .attr("id", grad2Id)
      .attr("x1", "0%").attr("y1", "0%")
      .attr("x2", "0%").attr("y2", "100%");
    gradient2.append("stop").attr("offset", "0%").style("stop-color", "#0105e0ff").style("stop-opacity", 0.4);
    gradient2.append("stop").attr("offset", "100%").style("stop-color", "#563cebff").style("stop-opacity", 0.4);

    // draw areas using unique gradient ids
    g.append("path").datum(data).attr("d", area1).style("fill", `url(#${grad1Id})`).style("opacity", 0)
      .transition().duration(1200).delay(200).style("opacity", 1);

    g.append("path").datum(data).attr("d", area2).style("fill", `url(#${grad2Id})`).style("opacity", 0)
      .transition().duration(1200).delay(400).style("opacity", 1);

    g.append("path").datum(data).attr("d", line1).style("fill", "none").style("stroke", "#6B47F5")
      .style("stroke-width", "5px").style("opacity", 0).transition().duration(1200).delay(600).style("opacity", 1);

    g.append("path").datum(data).attr("d", line2).style("fill", "none").style("stroke", "#4400FF")
      .style("stroke-width", "5px").style("opacity", 0).transition().duration(1200).delay(800).style("opacity", 1);

    // y labels
    g.selectAll('.y-label').data(yTicks).enter()
      .append('text')
      .attr('class', 'y-label')
      .attr('x', -10)
      .attr('y', d => yScale(d))
      .attr('dy', '0.35em')
      .style('text-anchor', 'end')
      .style('fill', 'rgba(255, 255, 255, 1)')
      .style('font-size', '18px')
      .style('font-family', 'Tawuniya')
      .style('font-weight', '800')
      .style('opacity', 0)
      .text(d => {
        if (d === 0) return '0';
        if (d >= 1000) return `${(d/1000).toFixed(d % 1000 === 0 ? 0 : 1)}k`;
        return d.toString();
      })
      .transition().duration(800).delay(600).style('opacity', 1);

    // x labels
    const xTicks = [1,2,3,4,5,6,7,8,9,10,11,12];
    g.selectAll('.x-label').data(xTicks).enter()
      .append('text')
      .attr('class', 'x-label')
      .attr('x', d => xScale(d))
      .attr('y', height + 20)
      .style('text-anchor', 'middle')
      .style('fill', 'rgba(255, 255, 255, 0.7)')
      .style('font-size', '12px')
      .style('font-weight', '400')
      .style('opacity', 0)
      .text(d => d)
      .transition().duration(800).delay(700).style('opacity', 1);

  }, [data, loading]);

  if (loading) {
    return (
      <div id="section3" onClick={onBack} className="loading">
        <div className="loading-text">Loading...</div>
      </div>
    );
  }

  return (
    <div id="section3" onClick={onBack}>
      <div className="section3-title">Current Request</div>

      <div className="legends-container">
        <div className="legend-item">
          <div className="legend-dot level1"></div>
          <span className="legend-text">Level 1 volume</span>
        </div>
        <div className="legend-item">
          <div className="legend-dot level2"></div>
          <span className="legend-text">Level 2 volume</span>
        </div>
      </div>

      <div ref={chartRef} className="chart-container"></div>
    </div>
  );
}
