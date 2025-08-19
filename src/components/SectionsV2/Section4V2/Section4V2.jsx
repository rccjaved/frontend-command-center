// src/views/admin/dashboard/Section4V2.jsx
import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Section4V2({
  onBack,
  apiUrl = `${import.meta.env.VITE_BASE_URL || ""}cases/get-cases`,
}) {
  const chartRef = useRef(null);
  const [apiData, setApiData] = useState(null);
  const tooltipRef = useRef(null);

  // Fetch data
  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        const res = await fetch(apiUrl);
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        if (!cancelled) setApiData(normalizeData(data));
      } catch (err) {
        if (!cancelled) setApiData(getEmptyData());
      }
    }
    fetchData();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiUrl]);

  // Normalize API shape & provide defaults
  function getEmptyData() {
    return {
      totalReviewed: 0,
      kpis: { rt10Count: 0, rt10Pct2: 0, rt60Count: 0, rt60Pct2: 0 },
      monthly: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, count: 0 })),
    };
  }
  function normalizeData(raw) {
    if (!raw) return getEmptyData();
    // Ensure expected fields exist
    const monthly = Array.from({ length: 12 }, (_, i) => {
      const found = (raw.monthly || []).find(m => +m.month === i + 1);
      return { month: i + 1, count: found ? Number(found.count) : 0 };
    });
    const kpis = raw.kpis || (raw.totalReviewed ? {} : {
      rt10Count: 0, rt10Pct2: 0, rt60Count: 0, rt60Pct2: 0
    });
    return {
      totalReviewed: raw.totalReviewed ?? 0,
      kpis: {
        rt10Count: kpis.rt10Count ?? raw.kpis?.rt10Count ?? 0,
        rt10Pct2: kpis.rt10Pct2 ?? raw.kpis?.rt10Pct2 ?? 0,
        rt60Count: kpis.rt60Count ?? raw.kpis?.rt60Count ?? 0,
        rt60Pct2: kpis.rt60Pct2 ?? raw.kpis?.rt60Pct2 ?? 0,
      },
      monthly
    };
  }

  // Draw chart whenever apiData changes or window resizes
  useEffect(() => {
    if (!apiData) return;
    drawChart();

    const handleResize = () => {
      drawChart();
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      // remove any lingering tooltip
      d3.select("body").selectAll(".s4-tooltip").remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiData]);

  function drawChart() {
    if (!chartRef.current || !apiData) return;

    // Remove old svg + tooltip
    d3.select(chartRef.current).selectAll("svg").remove();
    d3.select("body").selectAll(".s4-tooltip").remove();

    // Prepare data
    const data = apiData.monthly.map(m => ({
      monthIdx: m.month - 1,
      month: MONTH_NAMES[m.month - 1],
      value: +m.count
    }));

    const container = chartRef.current;
    const containerWidth = container.clientWidth || 600;
    const containerHeight = Math.min(260, Math.max(180, container.clientHeight || 200));
    const margin = { top: 12, right: Math.max(20, containerWidth * 0.06), bottom: 32, left: Math.max(30, containerWidth * 0.04) };
    const width = Math.max(200, containerWidth - margin.left - margin.right);
    const height = Math.max(80, containerHeight - margin.top - margin.bottom);

    const svg = d3.select(container)
      .append("svg")
      .attr("width", containerWidth)
      .attr("height", containerHeight)
      .style("overflow", "visible");

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    // X scale as point scale for months
    const xScale = d3.scalePoint()
      .domain(data.map(d => d.month))
      .range([0, width])
      .padding(0.3);

    const maxVal = d3.max(data, d => d.value) || 1;
    const yMax = Math.max(maxVal * 1.15, 10);
    const yScale = d3.scaleLinear()
      .domain([0, yMax])
      .range([height, 0]);

    // Y grid lines
    const yTicks = yScale.ticks(6);
    g.selectAll(".grid-line")
      .data(yTicks)
      .enter()
      .append("line")
      .attr("class", "grid-line")
      .attr("x1", 0)
      .attr("x2", width)
      .attr("y1", d => yScale(d))
      .attr("y2", d => yScale(d))
      .attr("stroke", "rgba(255,255,255,0.08)")
      .attr("stroke-dasharray", "4,4");

    // Area gradient
    const defs = svg.append("defs");
    const grad = defs.append("linearGradient")
      .attr("id", "s4AreaGrad")
      .attr("x1", "0%").attr("y1", "0%")
      .attr("x2", "0%").attr("y2", "100%");
    grad.append("stop").attr("offset", "0%").attr("stop-color", "#7b61ff").attr("stop-opacity", 0.22);
    grad.append("stop").attr("offset", "100%").attr("stop-color", "#7b61ff").attr("stop-opacity", 0.03);

    const curve = d3.curveBasis;
    const area = d3.area()
      .x(d => xScale(d.month))
      .y0(height)
      .y1(d => yScale(d.value))
      .curve(curve);

    const line = d3.line()
      .x(d => xScale(d.month))
      .y(d => yScale(d.value))
      .curve(curve);

    // Draw area
    g.append("path")
      .datum(data)
      .attr("d", area)
      .attr("fill", "url(#s4AreaGrad)")
      .attr("opacity", 0)
      .transition().duration(700).attr("opacity", 1);

    // Draw line
    g.append("path")
      .datum(data)
      .attr("d", line)
      .attr("fill", "none")
      .attr("stroke", "#6b3df6") // purple line
      .attr("stroke-width", 4)
      .attr("stroke-linecap", "round")
      .attr("opacity", 0)
      .transition().duration(700).delay(200).attr("opacity", 1);

    // Draw small dots
    // g.selectAll(".dot")
    //   .data(data)
    //   .enter()
    //   .append("circle")
    //   .attr("class", "dot")
    //   .attr("cx", d => xScale(d.month))
    //   .attr("cy", d => yScale(d.value))
    //   .attr("r", 4)
    //   .attr("fill", "#6b3df6")
    //   .attr("stroke", "#fff")
    //   .attr("stroke-width", 1.5)
    //   .attr("opacity", 0)
    //   .transition().duration(600).delay((d, i) => 300 + i * 30).attr("opacity", 1);

    // Month labels along bottom
    g.selectAll(".month-label")
      .data(data)
      .enter()
      .append("text")
      .attr("class", "month-label")
      .attr("x", d => xScale(d.month))
      .attr("y", height + 22)
      .attr("text-anchor", "middle")
      .text(d => d.month)
      .attr("fill", "rgba(255,255,255,0.75)")
      .attr("font-size", Math.max(10, Math.min(12, width / 60)));

    // Tooltip (div appended to body)
    const tooltip = d3.select("body").append("div")
      .attr("class", "s4-tooltip")
      .style("position", "absolute")
      .style("pointer-events", "none")
      .style("padding", "8px 10px")
      .style("background", "rgba(9,10,12,0.85)")
      .style("color", "#fff")
      .style("border-radius", "6px")
      .style("font-size", "12px")
      .style("opacity", 0)
      .style("z-index", 9999);
    tooltipRef.current = tooltip;

    // Hover interactions on dots
    g.selectAll(".dot")
      .on("mouseenter", (event, d) => {
        tooltip.style("opacity", 1)
          .html(`<strong>${d.month}</strong><div style="margin-top:4px">${d.value.toLocaleString()}</div>`);
      })
      .on("mousemove", (event) => {
        tooltip.style("left", (event.pageX + 12) + "px")
          .style("top", (event.pageY - 28) + "px");
      })
      .on("mouseleave", () => {
        tooltip.style("opacity", 0);
      });

    // Add highlighted pill label for the maximum point (like your screenshot)
    const maxPoint = data.reduce((acc, d) => (d.value > acc.value ? d : acc), { value: -Infinity });
    if (maxPoint && maxPoint.value >= 0) {
      const px = xScale(maxPoint.month);
      const py = yScale(maxPoint.value);

      // small white circle to highlight
      g.append("circle")
        .attr("cx", px)
        .attr("cy", py)
        .attr("r", 6)
        .attr("fill", "#fff")
        .attr("stroke", "#6b3df6")
        .attr("stroke-width", 2)
        .attr("opacity", 0)
        .transition().duration(400).attr("opacity", 1);

      // purple pill group (rect + text)
      const pillGroup = g.append("g")
        .attr("transform", `translate(${px + 8}, ${py - 18})`)
        .attr("opacity", 0);

      const formatted = formatNumberShort(maxPoint.value);
      const text = pillGroup.append("text")
        .text(formatted)
        .attr("x", 8)
        .attr("y", 12)
        .attr("font-size", 12)
        .attr("font-weight", 700)
        .attr("fill", "#fff");

      // measure text to draw rect
      const bbox = text.node().getBBox();
      pillGroup.insert("rect", "text")
        .attr("x", 0)
        .attr("y", 0)
        .attr("rx", 6)
        .attr("ry", 6)
        .attr("width", bbox.width + 16)
        .attr("height", bbox.height + 6)
        .attr("fill", "#6b3df6");

      pillGroup.transition().duration(500).delay(300).attr("opacity", 1);
    }

    // helper to format like '2.5k'
    function formatNumberShort(v) {
      if (v >= 1000000) return (v / 1000000).toFixed(1).replace(/\.0$/, '') + "M";
      if (v >= 1000) return (v / 1000).toFixed(1).replace(/\.0$/, '') + "k";
      return v.toString();
    }
  } // end drawChart

  // Render loading or UI
  if (!apiData) return <div>Loading...</div>;

  // Inline styles to match screenshot (rounded purple panel, white KPI cards)
  const panelStyle = {
    borderRadius: 16,
    padding: 18,
    background: "linear-gradient(180deg, rgba(104,44,241,0.10), rgba(24,18,56,0.18))",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.03)",
    width: "100%",
    boxSizing: "border-box",
  };

  const kpiCardStyle = {
    background: "rgba(255,255,255,0.98)",
    borderRadius: 12,
    padding: "12px 16px",
    minWidth: 150,
    boxShadow: "0 8px 22px rgba(0,0,0,0.18)",
    display: "flex",
    flexDirection: "column",
    gap: 6,
  };

  return (
    <div
      id="section4"
      onClick={onBack}
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        borderRadius: "16px",
        padding: 10,
        color: "white",
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        
      }}
    >
      {/* Panel */}
      <div style={panelStyle}>
        {/* Header */}
        <div style={{
          fontSize: 16,
          color: "rgba(255,255,255,0.95)",
          marginBottom: 22,
          textAlign: 'center',
          fontWeight: 600
        }}>
          Total Reviewed
        </div>

        {/* KPI row */}
        <div style={{
          display: "flex",
          justifyContent: "center",
          gap: 196,           
          marginBottom: "18px",
          flexWrap: "wrap"

        }}>
          {/* RT 10 */}
          <div style={kpiCardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}>RT in 10 Minutes</div>
              <div style={{
                fontSize: 13,
                fontWeight: 700,
                color: apiData.kpis.rt10Pct2 >= 0 ? "#10b981" : "#ef4444",
                
              }}>
                {apiData.kpis.rt10Pct2 >= 0 ? `+${apiData.kpis.rt10Pct2}%` : `${apiData.kpis.rt10Pct2}%`}
              </div>
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#0b1220", marginTop: 6 }}>
              {apiData.kpis.rt10Count?.toLocaleString?.() ?? apiData.kpis.rt10Count}
            </div>
          </div>

          {/* RT 60 */}
          <div style={kpiCardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}>RT in 60 Minutes</div>
              <div style={{
                fontSize: 13,
                fontWeight: 700,
                color: apiData.kpis.rt60Pct2 >= 0 ? "#ef4444" : "#ef4444"
              }}>
                {apiData.kpis.rt60Pct2 >= 0 ? `-${apiData.kpis.rt60Pct2}%` : `${apiData.kpis.rt60Pct2}%`}
              </div>
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#0b1220", marginTop: 6 }}>
              {apiData.kpis.rt60Count?.toLocaleString?.() ?? apiData.kpis.rt60Count}
            </div>
          </div>
        </div>


        {/* Chart container */}
        <div style={{
          borderRadius: 12,
          padding: 10,
          background: "linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.09))",
        }}>
          <div
            ref={chartRef}
            style={{
              width: "100%",
              height: 200,
              background: "transparent",
              overflow: "hidden",
              boxSizing: "border-box"
            }}
          />
        </div>
      </div>
    </div>
  );
}
