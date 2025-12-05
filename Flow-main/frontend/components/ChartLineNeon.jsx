// frontend/components/ChartLineNeon.jsx
"use client";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

export default function ChartLineNeon({ labels, dataValues, metric }) {
  const safeValues = dataValues.map(v => Math.max(0, v));

  const labelText = {
    clicks: "Clics",
    conversions: "Conversions",
    earnings: "Revenus ($)",
  }[metric];

  const data = {
    labels,
    datasets: [
      {
        label: labelText,
        data: safeValues,
        fill: true,
        backgroundColor: "rgba(140, 72, 255, 0.12)",
        borderColor: "#8f5bff",
        borderWidth: 3,
        pointRadius: 0,
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="bg-bgCard border border-border rounded-xl p-4 shadow-glow h-[300px]">
      <Line
        data={data}
        options={{
  responsive: true,
  maintainAspectRatio: false,
  plugins: { 
    legend: { display: false },
    tooltip: {
      enabled: true,
      backgroundColor: "#0F1625",
      borderColor: "#8f5bff",
      borderWidth: 1,
      titleFont: { size: 13, weight: "600" },
      bodyFont: { size: 13 },
      titleColor: "#fff",
      bodyColor: "#e5e7eb",
      padding: 10,
      displayColors: false,

      callbacks: {
        title: (items) => {
          const label = items[0].label;
          return `📅 ${label}`;
        },
        label: (ctx) => {
          const value = ctx.raw;
          const metric = ctx.dataset.label;

          if (metric.includes("Clic")) return `🖱️ Clics: ${value}`;
          if (metric.includes("Conversion")) return `🔥 Conversions: ${value}`;
          if (metric.includes("Revenue")) return `💰 Revenus: ${value}$`;

          return `${metric}: ${value}`;
        },
      },
    },
  },
  interaction: {
    mode: "nearest",
    intersect: false,
  },
  scales: {
    x: { 
      ticks: { color: "#9a9db0" }, 
      grid: { display: false } 
    },
    y: { 
      ticks: { color: "#9a9db0" }, 
      grid: { color: "rgba(140,72,255,0.10)" },
      beginAtZero: true 
    },
  },
}}
      />
    </div>
  );
}