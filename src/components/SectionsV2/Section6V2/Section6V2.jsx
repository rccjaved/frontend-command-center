import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

export default function Section6V2({ onBack }) {
  const chartRef = useRef();
  const [apiData, setApiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hoveredData, setHoveredData] = useState(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${import.meta.env.VITE_BASE_URL}teams/team-workforce`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        setApiData(data);
      } catch (err) {
        console.error('Error fetching data:', err);
        // Use sample data if API fails
        setApiData({
          totalTeams: 6,
          recoveryCount: 3,
          monthlyRecovery: [
            { month: 1, count: 0 }, { month: 2, count: 0 }, { month: 3, count: 0 },
            { month: 4, count: 0 }, { month: 5, count: 1 }, { month: 6, count: 1 },
            { month: 7, count: 2 }, { month: 8, count: 2 }, { month: 9, count: 1 },
            { month: 10, count: 0 }, { month: 11, count: 0 }, { month: 12, count: 0 }
          ],
          reworkCount: 1,
          monthlyRework: [
            { month: 1, count: 0 }, { month: 2, count: 0 }, { month: 3, count: 0 },
            { month: 4, count: 0 }, { month: 5, count: 0 }, { month: 6, count: 0 },
            { month: 7, count: 1 }, { month: 8, count: 1 }, { month: 9, count: 0 },
            { month: 10, count: 0 }, { month: 11, count: 0 }, { month: 12, count: 0 }
          ],
          rejectionCount: 2,
          monthlyRejection: [
            { month: 1, count: 0 }, { month: 2, count: 0 }, { month: 3, count: 0 },
            { month: 4, count: 0 }, { month: 5, count: 0 }, { month: 6, count: 1 },
            { month: 7, count: 2 }, { month: 8, count: 1 }, { month: 9, count: 0 },
            { month: 10, count: 0 }, { month: 11, count: 0 }, { month: 12, count: 0 }
          ]
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (!chartRef.current || !apiData) return;

    // Transform API data to chart format
    const recoveryData = apiData.monthlyRecovery.map(item => ({
      month: item.month,
      value: item.count
    }));

    const reworkData = apiData.monthlyRework.map(item => ({
      month: item.month,
      value: item.count
    }));

    const rejectionsData = apiData.monthlyRejection.map(item => ({
      month: item.month,
      value: item.count
    }));

    // Clear previous chart
    d3.select(chartRef.current).selectAll("*").remove();

    const containerWidth = chartRef.current.clientWidth;
    const containerHeight = 250;
    const margin = { top: 10, right: 10, bottom: 80, left: 35 };

    const svg = d3.select(chartRef.current)
      .append("svg")
      .attr("width", containerWidth)
      .attr("height", containerHeight);

    const width = containerWidth - margin.left - margin.right;
    const height = containerHeight - margin.top - margin.bottom;

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // Calculate dynamic Y-axis scale
    const allValues = [...recoveryData, ...reworkData, ...rejectionsData].map(d => d.value);
    const maxValue = Math.max(...allValues);
    const yDomainMax = maxValue === 0 ? 10 : Math.ceil(maxValue * 1.2);

    // Scales
    const xScale = d3.scaleLinear()
      .domain([1, 12])
      .range([0, width]);

    const yScale = d3.scaleLinear()
      .domain([0, yDomainMax])
      .range([height, 0]);

    // Create smooth curves
    const curve = d3.curveBasis;

    // Area generators for each metric
    const recoveryArea = d3.area()
      .x(d => xScale(d.month))
      .y0(height)
      .y1(d => yScale(d.value))
      .curve(curve);

    const reworkArea = d3.area()
      .x(d => xScale(d.month))
      .y0(height)
      .y1(d => yScale(d.value))
      .curve(curve);

    const rejectionsArea = d3.area()
      .x(d => xScale(d.month))
      .y0(height)
      .y1(d => yScale(d.value))
      .curve(curve);

    // Line generators for strokes
    const recoveryLine = d3.line()
      .x(d => xScale(d.month))
      .y(d => yScale(d.value))
      .curve(curve);

    const reworkLine = d3.line()
      .x(d => xScale(d.month))
      .y(d => yScale(d.value))
      .curve(curve);

    const rejectionsLine = d3.line()
      .x(d => xScale(d.month))
      .y(d => yScale(d.value))
      .curve(curve);

    // Generate dynamic Y-axis ticks
    const tickCount = 5;
    const yTicks = d3.ticks(0, yDomainMax, tickCount);
    
    // Add grid lines
    g.selectAll('.grid-line')
      .data(yTicks)
      .enter()
      .append('line')
      .attr('class', 'grid-line')
      .attr('x1', 0)
      .attr('x2', width)
      .attr('y1', d => yScale(d))
      .attr('y2', d => yScale(d))
      .style('stroke', 'rgba(255, 255, 255, 0.69)')
      .style('stroke-dasharray', '3,3')
      .style('opacity', 0)
      .transition()
      .duration(600)
      .delay(100)
      .style('opacity', 0.7);

    // Add gradients
    const defs = svg.append("defs");

    // Recovery gradient (green)
    const recoveryGradient = defs.append("linearGradient")
      .attr("id", "recoveryGradient")
      .attr("x1", "0%").attr("y1", "0%")
      .attr("x2", "0%").attr("y2", "100%");
    
    recoveryGradient.append("stop")
      .attr("offset", "0%")
      .style("stop-color", "#22c55e")
      .style("stop-opacity", 0.4);
    
    recoveryGradient.append("stop")
      .attr("offset", "100%")
      .style("stop-color", "#22c55e")
      .style("stop-opacity", 0.1);

    // Rework gradient (purple)
    const reworkGradient = defs.append("linearGradient")
      .attr("id", "reworkGradient")
      .attr("x1", "0%").attr("y1", "0%")
      .attr("x2", "0%").attr("y2", "100%");
    
    reworkGradient.append("stop")
      .attr("offset", "0%")
      .style("stop-color", "#8b5cf6")
      .style("stop-opacity", 0.4);
    
    reworkGradient.append("stop")
      .attr("offset", "100%")
      .style("stop-color", "#8b5cf6")
      .style("stop-opacity", 0.1);

    // Rejections gradient (orange)
    const rejectionsGradient = defs.append("linearGradient")
      .attr("id", "rejectionsGradient")
      .attr("x1", "0%").attr("y1", "0%")
      .attr("x2", "0%").attr("y2", "100%");
    
    rejectionsGradient.append("stop")
      .attr("offset", "0%")
      .style("stop-color", "#f59e0b")
      .style("stop-opacity", 0.4);
    
    rejectionsGradient.append("stop")
      .attr("offset", "100%")
      .style("stop-color", "#f59e0b")
      .style("stop-opacity", 0.1);

    // Add areas with animation
    g.append("path")
      .datum(rejectionsData)
      .attr("d", rejectionsArea)
      .style("fill", "url(#rejectionsGradient)")
      .style("opacity", 0)
      .transition()
      .duration(1200)
      .delay(200)
      .style("opacity", 1);

    g.append("path")
      .datum(reworkData)
      .attr("d", reworkArea)
      .style("fill", "url(#reworkGradient)")
      .style("opacity", 0)
      .transition()
      .duration(1200)
      .delay(400)
      .style("opacity", 1);

    g.append("path")
      .datum(recoveryData)
      .attr("d", recoveryArea)
      .style("fill", "url(#recoveryGradient)")
      .style("opacity", 0)
      .transition()
      .duration(1200)
      .delay(600)
      .style("opacity", 1);

    // Add stroke lines
    g.append("path")
      .datum(rejectionsData)
      .attr("d", rejectionsLine)
      .style("fill", "none")
      .style("stroke", "#f59e0b")
      .style("stroke-width", "2px")
      .style("opacity", 0)
      .transition()
      .duration(1200)
      .delay(800)
      .style("opacity", 1);

    g.append("path")
      .datum(reworkData)
      .attr("d", reworkLine)
      .style("fill", "none")
      .style("stroke", "#8b5cf6")
      .style("stroke-width", "2px")
      .style("opacity", 0)
      .transition()
      .duration(1200)
      .delay(1000)
      .style("opacity", 1);

    g.append("path")
      .datum(recoveryData)
      .attr("d", recoveryLine)
      .style("fill", "none")
      .style("stroke", "#22c55e")
      .style("stroke-width", "2px")
      .style("opacity", 0)
      .transition()
      .duration(1200)
      .delay(1200)
      .style("opacity", 1);

    // Add invisible hover areas for each month
    const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    
    g.selectAll('.hover-area')
      .data(months)
      .enter()
      .append('rect')
      .attr('class', 'hover-area')
      .attr('x', d => xScale(d) - (width / 24))
      .attr('y', 0)
      .attr('width', width / 12)
      .attr('height', height)
      .style('fill', 'transparent')
      .style('cursor', 'pointer')
      .on('mouseenter', (event, month) => {
        const recoveryValue = recoveryData.find(d => d.month === month)?.value || 0;
        const reworkValue = reworkData.find(d => d.month === month)?.value || 0;
        const rejectionValue = rejectionsData.find(d => d.month === month)?.value || 0;
        
        setHoveredData({
          month,
          recovery: recoveryValue,
          rework: reworkValue,
          rejection: rejectionValue
        });
        
        // Get mouse position relative to the chart container
        const containerRect = chartRef.current.getBoundingClientRect();
        const mouseX = event.clientX - containerRect.left;
        const mouseY = event.clientY - containerRect.top;
        
        setMousePosition({
          x: mouseX,
          y: mouseY
        });
      })
      .on('mousemove', (event) => {
        // Update mouse position on move
        const containerRect = chartRef.current.getBoundingClientRect();
        const mouseX = event.clientX - containerRect.left;
        const mouseY = event.clientY - containerRect.top;
        
        setMousePosition({
          x: mouseX,
          y: mouseY
        });
      })
      .on('mouseleave', () => {
        setHoveredData(null);
      });

    // Add Y-axis labels
    g.selectAll('.y-label')
      .data(yTicks)
      .enter()
      .append('text')
      .attr('class', 'y-label')
      .attr('x', -10)
      .attr('y', d => yScale(d))
      .attr('dy', '0.35em')
      .style('text-anchor', 'end')
      .style('fill', 'rgba(255, 255, 255, 0.7)')
      .style('font-size', '12px')
      .style('font-weight', '400')
      .style('opacity', 0)
      .text(d => {
        if (d === 0) return '0';
        if (d >= 1000) return `${(d/1000).toFixed(0)}k`;
        return d.toString();
      })
      .transition()
      .duration(800)
      .delay(600)
      .style('opacity', 1);

    // Add X-axis labels
    const xTicks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    
    g.selectAll('.x-label')
      .data(xTicks)
      .enter()
      .append('text')
      .attr('class', 'x-label')
      .attr('x', d => xScale(d))
      .attr('y', height + 20)
      .style('text-anchor', 'middle')
      .style('fill', 'rgba(255, 255, 255, 0.7)')
      .style('font-size', '9px')
      .style('font-weight', '400')
      .style('opacity', 0)
      .text(d => d)
      .transition()
      .duration(800)
      .delay(700)
      .style('opacity', 1);

  }, [apiData]);

  const getTooltipPosition = () => {
    if (!hoveredData || !chartRef.current) return { left: 0, top: 0 };
    
    const containerRect = chartRef.current.getBoundingClientRect();
    const tooltipWidth = 160;
    const tooltipHeight = 100;
    
    let left = mousePosition.x - tooltipWidth / 2;
    let top = mousePosition.y - tooltipHeight - 10;
    
    // Ensure tooltip stays within container bounds
    if (left < 0) left = 10;
    if (left + tooltipWidth > containerRect.width) left = containerRect.width - tooltipWidth - 10;
    if (top < 0) top = mousePosition.y + 10;
    
    return { left, top };
  };

  if (loading) {
    return (
      <div style={{
        borderRadius: '16px',
        padding: '24px',
        color: 'white',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '400px',
      }}>
        <div>Loading chart data...</div>
      </div>
    );
  }

  const tooltipPos = getTooltipPosition();

  return (
    <div id="section6" onClick={onBack} style={{
      borderRadius: '16px',
      padding: '24px',
      color: 'white',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
      overflow: 'hidden',
      position: 'relative',
    }}>
      {/* Legend */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '24px',
        marginBottom: '24px',
        flexWrap: 'wrap'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: '#22c55e'
          }}></div>
          <span style={{
            fontSize: '14px',
            color: 'rgba(255, 255, 255, 0.9)',
            fontWeight: '400'
          }}>Recovery</span>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: '#8b5cf6'
          }}></div>
          <span style={{
            fontSize: '14px',
            color: 'rgba(255, 255, 255, 0.9)',
            fontWeight: '400'
          }}>Rework</span>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: '#f59e0b'
          }}></div>
          <span style={{
            fontSize: '14px',
            color: 'rgba(255, 255, 255, 0.9)',
            fontWeight: '400'
          }}>Rejections</span>
        </div>
      </div>

      <div 
        ref={chartRef} 
        style={{
          width: '100%',
          height: '300px',
          background: 'transparent',
          overflow: 'visible',
          position: 'relative'
        }}
      />

      {/* Hover Tooltip */}
      {hoveredData && (
        <div style={{
          position: 'absolute',
          left: `${tooltipPos.left}px`,
          top: `${tooltipPos.top}px`,
          backgroundColor: 'rgba(0, 0, 0, 0.95)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          borderRadius: '8px',
          padding: '12px',
          fontSize: '12px',
          color: 'white',
          minWidth: '160px',
          zIndex: 1000,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
          pointerEvents: 'none',
          backdropFilter: 'blur(8px)'
        }}>
          <div style={{ 
            fontWeight: '600', 
            marginBottom: '8px',
            color: '#ffffff',
            fontSize: '13px'
          }}>
            Month {hoveredData.month}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#22c55e' }}></div>
            <span>Recovery: {hoveredData.recovery}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#8b5cf6' }}></div>
            <span>Rework: {hoveredData.rework}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#f59e0b' }}></div>
            <span>Rejections: {hoveredData.rejection}</span>
          </div>
        </div>
      )}
    </div>
  );
}