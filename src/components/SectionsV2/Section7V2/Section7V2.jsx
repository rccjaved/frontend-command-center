// Section7V2-responsive.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as d3 from 'd3';

export default function Section7V2({ onBack }) {
  const chartRef = useRef();
  const uid = useRef(`s7-${Math.random().toString(36).slice(2, 9)}`);

  const [data, setData] = useState([
    { category: "ASC", value: 70.2, color: "#8b5cf6" },
    { category: "Manual", value: 10.4, color: "#22c55e" },
    { category: "Auto", value: 10.4, color: "#3b82f6" }
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMedicalCareData = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_BASE_URL}cases/system-events`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const apiData = await response.json();

        const ascItem = apiData.breakdown?.find(item => item.category === "ASC Capacity" || item.category === "ASC");
        const manualItem = apiData.breakdown?.find(item => item.category === "Manual");
        const autoItem = apiData.breakdown?.find(item => item.category === "Auto" || item.category === "Automatic");

        setData([
          { category: "ASC", value: ascItem ? ascItem.pct : 0, color: "#8b5cf6" },
          { category: "Manual", value: manualItem ? manualItem.pct : 0, color: "#22c55e" },
          { category: "Auto", value: autoItem ? autoItem.pct : 0, color: "#3b82f6" }
        ]);
      } catch (error) {
        console.error('Error fetching medical care data:', error);
        setData([
          { category: "ASC", value: 0.00, color: "#8b5cf6" },
          { category: "Manual", value: 0.00, color: "#22c55e" },
          { category: "Auto", value: 0.00, color: "#3b82f6" }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchMedicalCareData();
  }, []);

  // draw function that uses current container size
  const draw = useCallback(() => {
    if (!chartRef.current || loading) return;

    // clear
    d3.select(chartRef.current).selectAll('*').remove();

    // compute dims based on actual container
    const containerWidth = chartRef.current.clientWidth || 280;
    const containerHeight = chartRef.current.clientHeight || 240;

    // small padding to keep labels inside view
    const edgePadding = 12;

    // radius calculations scale with container
    const radius = Math.min(containerWidth, containerHeight) / 2 - 36;
    const innerRadius = Math.max(12, radius * 0.6);

    // create responsive svg using viewBox
    const svg = d3.select(chartRef.current)
      .append('svg')
      .attr('viewBox', `0 0 ${containerWidth} ${containerHeight}`)
      .attr('preserveAspectRatio', 'xMidYMid meet')
      .attr('width', '100%')
      .attr('height', '100%')
      .style('overflow', 'hidden');

    const g = svg.append('g').attr('transform', `translate(${containerWidth / 2}, ${containerHeight / 2})`);

    // ids
    const ascId = `${uid.current}-ascGradient`;
    const manualId = `${uid.current}-manualGradient`;
    const autoId = `${uid.current}-autoGradient`;
    const shadowId = `${uid.current}-shadow`;
    const labelShadowId = `${uid.current}-labelShadow`;

    const pie = d3.pie()
      .value(d => d.value)
      .sort(null)
      .startAngle(-Math.PI / 2)
      .endAngle(3 * Math.PI / 2)
      .padAngle(0.06);

    const arc = d3.arc()
      .innerRadius(innerRadius)
      .outerRadius(radius)
      .cornerRadius(12);

    const arcs = pie(data);

    // defs
    const defs = svg.append('defs');

    defs.append('linearGradient').attr('id', ascId).attr('x1', '0%').attr('y1', '0%').attr('x2', '100%').attr('y2', '100%')
      .append('stop').attr('offset', '0%').style('stop-color', '#a855f7');
    d3.select(`#${ascId}`).append('stop').attr('offset', '100%').style('stop-color', '#7c3aed');

    defs.append('linearGradient').attr('id', manualId).attr('x1', '0%').attr('y1', '0%').attr('x2', '100%').attr('y2', '100%')
      .append('stop').attr('offset', '0%').style('stop-color', '#34d399');
    d3.select(`#${manualId}`).append('stop').attr('offset', '100%').style('stop-color', '#10b981');

    defs.append('linearGradient').attr('id', autoId).attr('x1', '0%').attr('y1', '0%').attr('x2', '100%').attr('y2', '100%')
      .append('stop').attr('offset', '0%').style('stop-color', '#60a5fa');
    d3.select(`#${autoId}`).append('stop').attr('offset', '100%').style('stop-color', '#3b82f6');

    const filter = defs.append('filter').attr('id', shadowId).attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%');
    filter.append('feDropShadow').attr('dx', 0).attr('dy', 4).attr('stdDeviation', 8).attr('flood-color', 'rgba(0,0,0,0.28)');

    const labelShadow = defs.append('filter').attr('id', labelShadowId).attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%');
    labelShadow.append('feDropShadow').attr('dx', 0).attr('dy', 2).attr('stdDeviation', 4).attr('flood-color', 'rgba(0,0,0,0.36)');

    // draw arcs
    g.selectAll('path')
      .data(arcs)
      .enter()
      .append('path')
      .attr('fill', (d, i) => {
        const list = [`url(#${ascId})`, `url(#${manualId})`, `url(#${autoId})`];
        return list[i];
      })
      .attr('filter', `url(#${shadowId})`)
      .each(function (d) { this._current = { startAngle: d.startAngle, endAngle: d.startAngle }; })
      .transition().duration(1100).delay((d, i) => i * 120)
      .attrTween('d', function (d) {
        const inter = d3.interpolate(this._current, d);
        this._current = inter(0);
        return t => arc(inter(t));
      });

    // center circle and total
    g.append('circle')
      .attr('r', innerRadius - 8)
      .attr('fill', 'rgba(255,255,255,0.98)')
      .attr('filter', `url(#${shadowId})`)
      .style('opacity', 0)
      .transition().duration(600).delay(500).style('opacity', 1);

    const totalPercentage = data.reduce((s, it) => s + it.value, 0);
    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .style('font-size', Math.max(12, containerWidth * 0.06) + 'px')
      .style('font-weight', '800')
      .style('fill', '#1f2937')
      .style('font-family', "'Inter', sans-serif")
      .style('opacity', 0)
      .text(`${Math.round(totalPercentage)}%`)
      .transition().duration(600).delay(700).style('opacity', 1);

    // Labels: compute and clamp inside the svg
    const bbox = { width: Math.max(48, containerWidth * 0.18), height: Math.max(22, containerHeight * 0.11) };
    const halfW = containerWidth / 2;
    const halfH = containerHeight / 2;
    const minX = -halfW + bbox.width / 2 + edgePadding;
    const maxX = halfW - bbox.width / 2 - edgePadding;
    const minY = -halfH + bbox.height / 2 + edgePadding;
    const maxY = halfH - bbox.height / 2 - edgePadding;

    // labelRadius: scaled but clamped so labels don't go too far out on small viewports
    const labelRadius = radius + Math.min(56, containerWidth * 0.18);

    // small timeout to allow transitions to show nicely
    setTimeout(() => {
      arcs.forEach((d, i) => {
        const angle = (d.startAngle + d.endAngle) / 2;
        let labelX = Math.cos(angle - Math.PI / 2) * labelRadius;
        let labelY = Math.sin(angle - Math.PI / 2) * labelRadius;

        if (i === 0) { labelX += 10; labelY -= 8; }
        else if (i === 1) { labelX -= 10; labelY += 6; }
        else { labelX -= 6; labelY += 10; }

        labelX = Math.max(Math.min(labelX, maxX), minX);
        labelY = Math.max(Math.min(labelY, maxY), minY);

        const labelGroup = g.append('g').style('opacity', 0);

        const fillColor = d.data.color === "#8b5cf6" ? "rgba(139,92,246,0.18)" :
          d.data.color === "#22c55e" ? "rgba(34,197,94,0.18)" :
            "rgba(59,130,246,0.18)";
        const strokeColor = d.data.color === "#8b5cf6" ? "#6d28d9" :
          d.data.color === "#22c55e" ? "#16a34a" : "#2563eb";

        labelGroup.append('rect')
          .attr('x', labelX - bbox.width / 2)
          .attr('y', labelY - bbox.height / 2)
          .attr('width', bbox.width)
          .attr('height', bbox.height)
          .attr('rx', 6)
          .attr('ry', 6)
          .attr('fill', fillColor)
          .attr('stroke', strokeColor)
          .attr('stroke-width', 1.4)
          .attr('filter', `url(#${labelShadowId})`);

        labelGroup.append('text')
          .attr('x', labelX)
          .attr('y', labelY)
          .attr('text-anchor', 'middle')
          .attr('dy', '0.35em')
          .style('font-size', Math.max(10, containerWidth * 0.04) + 'px')
          .style('font-weight', '700')
          .style('fill', 'white')
          .style('font-family', "'Inter', sans-serif")
          .text(`${d.data.value}%`);

        labelGroup.transition().duration(520).delay(700 + i * 80).style('opacity', 1);
      });
    }, 80);

  }, [data, loading]);

  // redraw on data change and on resize (debounced)
  useEffect(() => {
    draw();
    const handleResize = () => {
      // debounce
      if (chartRef.current.__resizeTimeout) clearTimeout(chartRef.current.__resizeTimeout);
      chartRef.current.__resizeTimeout = setTimeout(() => {
        draw();
      }, 120);
    };
    window.addEventListener('resize', handleResize);
    // also observe element size changes (optional, better UX)
    let ro;
    try {
      ro = new ResizeObserver(() => { handleResize(); });
      if (chartRef.current) ro.observe(chartRef.current);
    } catch (e) { /* ResizeObserver not available fallback to window resize */ }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (ro && chartRef.current) ro.unobserve(chartRef.current);
    };
  }, [draw]);

  if (loading) {
    return (
      <div id="section7" onClick={onBack} className="section7-root loading">
        <div className="loading-text">Loading...</div>
      </div>
    );
  }

  return (
    <div id="section7" onClick={onBack} className="section7-root">
      <div className="s7-header">
        <h2 className="s7-title">Medical Care Unit</h2>
      </div>

      <div className="s7-body">
        <div
          ref={chartRef}
          className="s7-chart"
          // inline fallback size; CSS will clamp via media queries
          style={{
            width: 'min(36vw, 240px)',
            maxWidth: '240px',
            minWidth: '160px',
            height: 'auto',
            aspectRatio: '260 / 210'
          }}
        />
        <div className="s7-legend">
          <div className="legend-item"><div className="dot purple" /> <span>ASC</span></div>
          <div className="legend-item"><div className="dot green" /> <span>Manual</span></div>
          <div className="legend-item"><div className="dot blue" /> <span>Auto</span></div>
        </div>
      </div>
    </div>
  );
}
