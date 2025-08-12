import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
} from "recharts";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";

export default function BinStatistics() {
  const [bins, setBins] = useState([]);
  const [selectedBinId, setSelectedBinId] = useState("");
  const [binHistoryData, setBinHistoryData] = useState([]);
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const fetchData = () => {
    const token = localStorage.getItem("token");
    if (!token) return logout();

    axios
      .get(`${import.meta.env.VITE_API_URL}/bins/assigned`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setBins(res.data))
      .catch(() => setBins([]));
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  // Fetch real bin history from backend
const fetchBinHistory = (binId) => {
  if (!binId) {
    setBinHistoryData([]);
    return;
  }
  const token = localStorage.getItem("token");
  if (!token) return logout();

  axios
    .get(`${import.meta.env.VITE_API_URL}/bins/history/${binId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then((res) => {
      const formattedData = res.data.map((item) => ({
        // Keep seconds in the time format so updates in the same minute are still visible
        time: new Date(item.updated_at).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit", // <-- Added
        }),
        fill_level: item.fill_level,
      }));
      setBinHistoryData(formattedData);
    })
    .catch(() => setBinHistoryData([]));
};


  // Call fetchBinHistory when selectedBinId changes
  useEffect(() => {
    fetchBinHistory(selectedBinId);
  }, [selectedBinId]);

  const totalBins = bins.length;
  const binsFull = bins.filter(
    (b) => b.fill_level != null && b.fill_level >= 80
  ).length;

  const binsWithFill = bins.filter((b) => b.fill_level != null);
  const averageFill =
    binsWithFill.length > 0
      ? binsWithFill.reduce((sum, b) => sum + b.fill_level, 0) /
        binsWithFill.length
      : 0;

  const fillStats = {
    low: bins.filter((b) => b.fill_level != null && b.fill_level < 40).length,
    medium: bins.filter(
      (b) => b.fill_level != null && b.fill_level >= 40 && b.fill_level < 80
    ).length,
    high: binsFull,
  };

  const chartData = [
    { name: "Low (<40%)", value: fillStats.low },
    { name: "Medium (40–79%)", value: fillStats.medium },
    { name: "High (≥80%)", value: fillStats.high },
  ];

  const chartColors = ["#4ade80", "#facc15", "#f87171"];

  return (
    <div className="p-8 bg-gray-50 min-h-screen font-sans text-gray-800">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700"
      >
        &larr; Back to Dashboard
      </button>
        <div className="  text-center text-3xl bg-emerald-100 font-extrabold text-emerald-700 mb-6" >
      <h2 className="text-3xl font-bold mb-4 bg-emerald-900 text-white">
        Bins Statistics
      </h2>
      <div>
        Total bins assigned: <strong>{totalBins}</strong>
      </div>
      <div>
        Bins needing emptying (≥ 80% full): <strong>{binsFull}</strong>
      </div>
      <div>
        Average fill level: <strong>{averageFill.toFixed(1)}%</strong>
      </div>
      </div>

      {/* Bigger Pie chart container */}
      <div className="mt-8" style={{ height: 300 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={120} // increased radius here
              label
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={chartColors[index]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-10 border-t pt-6">
        <h3 className="text-lg font-semibold text-emerald-700 mb-4">
          Bin Fill Level Over Time
        </h3>
        <div className="mb-4">
          <label className="text-sm font-medium text-gray-700 mr-2">
            Select Bin:
          </label>
          <select
            className="border border-gray-300 rounded px-3 py-1"
            value={selectedBinId}
            onChange={(e) => setSelectedBinId(e.target.value)}
          >
            <option value="" disabled>
              Select a bin
            </option>
            {bins.map((bin) => (
              <option key={bin.id} value={bin.id.toString()}>
                Bin #{bin.id} - {bin.location}
              </option>
            ))}
          </select>
        </div>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={binHistoryData}>
              <XAxis dataKey="time" stroke="#555" />
             <YAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Tooltip formatter={(val) => `${val}%`} />
              <Line
                type="monotone"
                dataKey="fill_level"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
