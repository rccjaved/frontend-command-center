import React, { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';

export default function Section2V2({ onBack }) {
  const chartRef = useRef();
  const [data, setData] = useState([
    { category: "Policy Grounds", value: 94.2, color: "#FF8901" },
    { category: "Medical Grounds", value: 25.8, color: "#FFF760" }
  ]);
  const [totalCount, setTotalCount] = useState(153);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRejectedCases = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_BASE_URL}cases/rejected-cases`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const apiData = await response.json();

        // Always ensure both Policy Grounds and Medical Grounds are shown
        const policyItem = apiData.breakdown.find(item => item.category === "Policy");
        const medicalItem = apiData.breakdown.find(item => item.category === "Medical");

        const transformedData = [
          {
            category: "Policy Grounds",
            value: policyItem ? policyItem.pct : 0,
            color: "#FF8901"
          },
          {
            category: "Medical Grounds",
            value: medicalItem ? medicalItem.pct : 0,
            color: "#FFF760"
          }
        ];

        setData(transformedData);
        setTotalCount(apiData.totalRejected);

      } catch (error) {
        console.error('Error fetching rejected cases:', error);
        // On error, set both values to 0
        setData([
          { category: "Policy Grounds", value: 0, color: "#FF8901" },
          { category: "Medical Grounds", value: 0, color: "#FFF760" }
        ]);
        setTotalCount(0);
      } finally {
        setLoading(false);
      }
    };

    fetchRejectedCases();
  }, []);

  useEffect(() => {
    if (!chartRef.current || loading) return;

    // Clear previous chart
    d3.select(chartRef.current).selectAll("*").remove();

    const containerWidth = chartRef.current.clientWidth;
    const containerHeight = 260;
    const radius = Math.min(containerWidth, containerHeight) / 2 - 50; // More space for labels
    const innerRadius = radius * 0.65;

    const svg = d3.select(chartRef.current)
      .append("svg")
      .attr("width", containerWidth)
      .attr("height", containerHeight);

    const g = svg.append("g")
      .attr("transform", `translate(${containerWidth / 2}, ${containerHeight / 2})`);

    // Create pie generator with padding for gaps
    const pie = d3.pie()
      .value(d => d.value)
      .sort(null)
      .startAngle(-Math.PI / 2)
      .endAngle(3 * Math.PI / 2)
      .padAngle(0.06); // Slightly reduced padding

    // Create arc generator
    const arc = d3.arc()
      .innerRadius(innerRadius)
      .outerRadius(radius)
      .cornerRadius(8);

    // Create arcs data
    const arcs = pie(data);

    // Add gradients
    const defs = svg.append("defs");

    // ASC Capacity gradient (orange)
    const ascGradient = defs.append("linearGradient")
      .attr("id", "ascGradient")
      .attr("x1", "0%").attr("y1", "0%")
      .attr("x2", "100%").attr("y2", "100%");

    ascGradient.append("stop")
      .attr("offset", "0%")
      .style("stop-color", "#FF8901");

    ascGradient.append("stop")
      .attr("offset", "100%")
      .style("stop-color", "#FF6B01");

    // Manual gradient (yellow)
    const manualGradient = defs.append("linearGradient")
      .attr("id", "manualGradient")
      .attr("x1", "0%").attr("y1", "0%")
      .attr("x2", "100%").attr("y2", "100%");

    manualGradient.append("stop")
      .attr("offset", "0%")
      .style("stop-color", "#FFF760");

    manualGradient.append("stop")
      .attr("offset", "100%")
      .style("stop-color", "#FFE000");

    // Add shadow filter
    const filter = defs.append("filter")
      .attr("id", "shadow")
      .attr("x", "-50%")
      .attr("y", "-50%")
      .attr("width", "200%")
      .attr("height", "200%");

    filter.append("feDropShadow")
      .attr("dx", 0)
      .attr("dy", 4)
      .attr("stdDeviation", 8)
      .attr("flood-color", "rgba(0, 0, 0, 0.3)");

    // Label shadow filter
    const labelShadow = defs.append("filter")
      .attr("id", "labelShadow")
      .attr("x", "-50%")
      .attr("y", "-50%")
      .attr("width", "200%")
      .attr("height", "200%");

    labelShadow.append("feDropShadow")
      .attr("dx", 0)
      .attr("dy", 2)
      .attr("stdDeviation", 4)
      .attr("flood-color", "rgba(0, 0, 0, 0.4)");

    // Create path elements with animation (no unused variable)
    g.selectAll("path")
      .data(arcs)
      .enter()
      .append("path")
      .attr("fill", (d, i) => {
        const gradients = ["url(#ascGradient)", "url(#manualGradient)"];
        return gradients[i];
      })
      .attr("filter", "url(#shadow)")
      .each(function(d) {
        this._current = { startAngle: d.startAngle, endAngle: d.startAngle };
      })
      .transition()
      .duration(1500)
      .delay((d, i) => i * 200)
      .attrTween("d", function(d) {
        const interpolate = d3.interpolate(this._current, d);
        this._current = interpolate(0);
        return function(t) {
          return arc(interpolate(t));
        };
      });

    // Add center circle
    g.append("circle")
      .attr("r", innerRadius - 8)
      .attr("fill", "rgba(255, 255, 255, 0.98)")
      .attr("filter", "url(#shadow)")
      .style("opacity", 0)
      .transition()
      .duration(800)
      .delay(800)
      .style("opacity", 1);

    // Calculate total percentage for center text
    const totalPercentage = data.reduce((sum, item) => sum + item.value, 0);

    // Add center text
    g.append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .style("font-size", "16px")
      .style("font-weight", "800")
      .style("fill", "#1f2937")
      .style("font-family", "'Tawuniya'")
      .style("opacity", 0)
      .text(`${Math.round(totalPercentage)}%`)
      .transition()
      .duration(800)
      .delay(1200)
      .style("opacity", 1);

    // Add percentage labels with better positioning
    setTimeout(() => {
      arcs.forEach((d, i) => {
        const angle = (d.startAngle + d.endAngle) / 2;

        // Better label positioning logic
        let labelRadius, labelX, labelY;

        if (i === 0) { // Orange segment (Policy)
          labelRadius = radius + 35;
          labelX = Math.cos(angle - Math.PI / 2) * labelRadius;
          labelY = Math.sin(angle - Math.PI / 2) * labelRadius;
          // Adjust position to match reference
          labelX += 10;
          labelY -= 5;
        } else { // Yellow segment (Medical)
          labelRadius = radius + 35;
          labelX = Math.cos(angle - Math.PI / 2) * labelRadius;
          labelY = Math.sin(angle - Math.PI / 2) * labelRadius;
          // Adjust position to match reference
          labelX -= 10;
          labelY += 15;
        }

        // Create label group
        const labelGroup = g.append("g")
          .style("opacity", 0);

        // Add percentage label box with rounded corners
        const bbox = { width: 60, height: 28 };

        // Create color with 20% opacity for fill and darker stroke
        const fillColor = d.data.color === "#FF8901" ? "rgba(255, 137, 1, 0.2)" : "rgba(255, 247, 96, 0.2)";
        const strokeColor = d.data.color === "#FF8901" ? "#CC6A00" : "#CCBA00";

        labelGroup.append("rect")
          .attr("x", labelX - bbox.width / 2)
          .attr("y", labelY - bbox.height / 2)
          .attr("width", bbox.width)
          .attr("height", bbox.height)
          .attr("rx", 6)
          .attr("ry", 6)
          .attr("fill", fillColor)
          .attr("stroke", strokeColor)
          .attr("stroke-width", 1.5)
          .attr("filter", "url(#labelShadow)");

        // Add percentage text
        labelGroup.append("text")
          .attr("x", labelX)
          .attr("y", labelY)
          .attr("text-anchor", "middle")
          .attr("dy", "0.35em")
          .style("font-size", "13px")
          .style("font-weight", "700")
          .style("fill", "white")
          .style("font-family", "Tawuniya")
          .text(`${d.data.value}%`);

        // Animate label group
        labelGroup
          .transition()
          .duration(600)
          .delay(1800 + i * 100)
          .style("opacity", 1);
      });
    }, 100);

  }, [data, loading]);

  if (loading) {
    return (
      <div id="section2" onClick={onBack} style={{
        fontFamily: "Tawuniya",
        borderRadius: '16px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '300px'
      }}>
        <div style={{ color: 'white', fontSize: '18px' }}>Loading...</div>
      </div>
    );
  }

  return (
    <div id="section2" onClick={onBack} style={{
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      borderRadius: '16px',
      boxSizing: 'border-box',
      overflow: 'hidden',
      position: 'relative',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
      }}>
        <div>
          <h2 style={{
            fontSize: '16px',
            fontWeight: '400',
            color: 'rgba(255, 255, 255, 0.8)',
            margin: 0,
            letterSpacing: '0.5px'
          }}>Rejections</h2>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        flexWrap: 'wrap'
      }}>
        {/* Left Side - Total Count */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          flex: '0 0 auto',
          marginTop: '30px'
        }}>
          <div style={{
            fontSize: '18px',
            color: '#fff',
            fontWeight: '600',
            marginBottom: '12px',
            letterSpacing: '0.3px'
          }}>Total Count</div>
          <div style={{
            fontSize: '22px',
            color: '#FFFFFF',
            fontWeight: '700',
            lineHeight: '1',
            textAlign: 'center'
          }}>{totalCount}</div>
        </div>

        {/* Chart */}
        <div
          ref={chartRef}
          style={{
            width: '80px',
            height: '80px',
            flex: '1 1 auto',
            minWidth: '80px',
            marginTop: '-100px',      
          }}
        />
      </div>
    </div>
  );
}
