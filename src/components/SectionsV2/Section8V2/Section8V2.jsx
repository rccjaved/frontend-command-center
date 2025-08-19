// Section8V2.jsx
import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import './Section8V2.css';

export default function Section8V2({ onBack }) {
  const chartRef = useRef();
  const uidRef = useRef(Math.random().toString(36).slice(2,9)); // unique suffix for this instance
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const lastData = useRef(null);

  useEffect(() => {
    let intervalId;

    const fetchData = async () => {
      try {
        setLoading(false);
        setError(null);

        const response = await fetch(`${import.meta.env.VITE_BASE_URL}cases/pending_events`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const apiData = await response.json();

        const chartData = apiData.monthlyFirstTime.map((firstTimeItem, index) => ({
          month: firstTimeItem.month,
          level1: firstTimeItem.count,
          level2: firstTimeItem.count + (apiData.monthlyRepeat[index]?.count || 0)
        }));

        const isSame =
          lastData.current &&
          JSON.stringify(lastData.current) === JSON.stringify(chartData);

        if (!isSame) {
          setData(chartData);
          lastData.current = chartData;
        }
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        console.error('Error fetching data:', err);
      }
    };

    fetchData();
    intervalId = setInterval(fetchData, 5000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
  if (!chartRef.current || !data || loading) return;

  d3.select(chartRef.current).selectAll("*").remove();

  const containerWidth = chartRef.current.clientWidth || 600;
  const containerHeight = 250;

  // make left margin adaptive so y-labels don't get clipped on small screens
  const leftMargin = Math.max(36, Math.round(containerWidth * 0.06)); // ~6% or at least 36px
  const margin = { top: 20, right: 22, bottom: 40, left: leftMargin };

  // create SVG with responsive viewBox
  const totalWidth = containerWidth;
  const totalHeight = containerHeight;
  const svg = d3.select(chartRef.current)
    .append("svg")
    .attr("viewBox", `0 0 ${totalWidth} ${totalHeight}`)
    .attr("preserveAspectRatio", "xMinYMin meet")
    .style("width", "100%")
    .style("height", `${totalHeight}px`) // fixed pixel height (keeps aspect visually consistent)
    .style("overflow", "visible");

  const width = totalWidth - margin.left - margin.right;
  const height = totalHeight - margin.top - margin.bottom;
  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

  const maxValue = Math.max(...data.map(d => d.level2));
  const yDomainMax = maxValue === 0 ? 10 : Math.ceil(maxValue * 1.2);

  const xScale = d3.scaleLinear().domain([1,12]).range([0,width]);
  const yScale = d3.scaleLinear().domain([0,yDomainMax]).range([height,0]);

  const curve = d3.curveBasis;
  const area1 = d3.area().x(d => xScale(d.month)).y0(height).y1(d => yScale(d.level1)).curve(curve);
  const area2 = d3.area().x(d => xScale(d.month)).y0(d => yScale(d.level1)).y1(d => yScale(d.level2)).curve(curve);
  const line1 = d3.line().x(d => xScale(d.month)).y(d => yScale(d.level1)).curve(curve);
  const line2 = d3.line().x(d => xScale(d.month)).y(d => yScale(d.level2)).curve(curve);

  const tickCount = 5;
  const yTicks = d3.ticks(0, yDomainMax, tickCount);

  // grid lines
  g.selectAll('.grid-line').data(yTicks).enter()
    .append('line')
    .attr('class','grid-line')
    .attr('x1',0).attr('x2',width)
    .attr('y1',d => yScale(d)).attr('y2',d => yScale(d))
    .style('stroke','rgba(255,255,255,0.12)').style('stroke-dasharray','3,6')
    .style('opacity',0).transition().duration(600).delay(100).style('opacity',1);

  // unique gradients
  const uid = uidRef.current;
  const grad1Id = `section8-gradient1-${uid}`;
  const grad2Id = `section8-gradient2-${uid}`;

  const defs = svg.append("defs");
  const gradient1 = defs.append("linearGradient").attr("id", grad1Id).attr("x1","0%").attr("y1","0%").attr("x2","0%").attr("y2","100%");
  gradient1.append("stop").attr("offset","0%").attr("stop-color","#FF7B00").attr("stop-opacity",0.42);
  gradient1.append("stop").attr("offset","100%").attr("stop-color","#FF7B00").attr("stop-opacity",0.06);

  const gradient2 = defs.append("linearGradient").attr("id", grad2Id).attr("x1","0%").attr("y1","0%").attr("x2","0%").attr("y2","100%");
  gradient2.append("stop").attr("offset","0%").attr("stop-color","#FF0000").attr("stop-opacity",0.38);
  gradient2.append("stop").attr("offset","100%").attr("stop-color","#FF0000").attr("stop-opacity",0.06);

  g.append("path").datum(data).attr("d", area1).style("fill", `url(#${grad1Id})`).style("opacity",0)
    .transition().duration(1000).delay(200).style("opacity",1);

  g.append("path").datum(data).attr("d", area2).style("fill", `url(#${grad2Id})`).style("opacity",0)
    .transition().duration(1000).delay(350).style("opacity",1);

  g.append("path").datum(data).attr("d", line1).style("fill","none").style("stroke","#FF7B00").style("stroke-width","4px").style("opacity",0)
    .transition().duration(1000).delay(550).style("opacity",1);

  g.append("path").datum(data).attr("d", line2).style("fill","none").style("stroke","#FF0000").style("stroke-width","4px").style("opacity",0)
    .transition().duration(1000).delay(700).style("opacity",1);

  // responsive font sizes based on width
  const yFontSize = Math.max(10, Math.round(containerWidth / 60)); // adjusts down on small screens
  const xFontSize = Math.max(10, Math.round(containerWidth / 80));

  g.selectAll('.y-label')
    .data(yTicks)
    .enter()
    .append('text')
    .attr('class','y-label')
    .attr('x', -10)
    .attr('y', d => yScale(d))
    .attr('dy','0.35em')
    .style('text-anchor','end')
    .style('fill','#fff')
    .style('font-size', `${yFontSize}px`)
    .style('font-weight','800')
    .style('opacity',0)
    .text(d => {
      if (d === 0) return '0';
      if (d >= 1000) return `${(d/1000).toFixed(0)}k`;
      return d.toString();
    })
    .transition().duration(800).delay(600).style('opacity',1);

  const xTicks = d3.range(1,13);
  g.selectAll('.x-label').data(xTicks).enter()
    .append('text')
    .attr('class','x-label')
    .attr('x', d => xScale(d))
    .attr('y', height + 22)
    .style('text-anchor','middle')
    .style('fill','rgba(255,255,255,0.75)')
    .style('font-size', `${xFontSize}px`)
    .style('opacity',0)
    .text(d => d)
    .transition().duration(800).delay(700).style('opacity',1);

}, [data, loading]);


  if (loading) {
    return (
      <div id="section8" onClick={onBack} className="loading">
        <div className="loading-text">Loading chart data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div id="section8" onClick={onBack} className="error">
        <div className="error-title">Error loading data</div>
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div id="section8" onClick={onBack}>
      <div className="section8-header">
        <div className="legends-stack">
          <div className="legend-row">
            <div className="legend-dot orange"></div>
            <div className="legend-text">1st time pending count</div>
          </div>
          <div className="legend-row">
            <div className="legend-dot red"></div>
            <div className="legend-text">More than once pending</div>
          </div>
          <div className="legend-row">
            <div className="legend-dot purple"></div>
            <div className="legend-text">RT in 10 Minutes</div>
          </div>
        </div>

        <div className="section8-title">Pending Requests</div>
      </div>

      <div className="chart-box">
        <div ref={chartRef} className="chart-container" />
      </div>
    </div>
  );
}
