import React, { useState, useEffect, useContext } from "react";
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from "react-leaflet";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import L from "leaflet";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import "leaflet/dist/leaflet.css";
import { PinIcon } from "lucide-react";



const governorateCoords = {
  Beirut: [33.893791, 35.501777],
  Mount_Lebanon: [33.8333, 35.5833],
  North: [34.4367, 35.8497],
  Akkar: [34.5393, 36.078],
  South: [33.5606, 35.3758],
  Nabatieh: [33.3775, 35.4828],
  Bekaa: [33.8466, 35.902],
  Baalbak: [34.0058, 36.2181],
  Keserwan_Jbeil: [34.0464, 35.6399],
};

function createColoredIcon(color) {
  return L.divIcon({
    html: `<div style=" font-size: 24px; line-height: 24px; color: ${color}; text-shadow: 0 0 2px #00000077; "> 🗑️ </div>`,
    className: "",
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
  });
}

export default function DashboardLayout() {
  const [position, setPosition] = useState([33.8938 , 35.5018 ]);
  const [user, setUser] = useState(null);
  const [bins, setBins] = useState([]);
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const fetchData = () => {
    const token = localStorage.getItem("token");
    if (!token) return logout();

    axios
      .get(`${import.meta.env.VITE_API_URL}/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setUser(res.data))
      .catch(() => logout());

    axios
      .get(`${import.meta.env.VITE_API_URL}/bins/assigned`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setBins(res.data))
      .catch(() => setBins([]));
  };

  useEffect(() => {
    fetchData();
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setPosition([latitude, longitude]);
        },
        () => console.warn("Geolocation failed, using default.")
      );
    }
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const getBinCoords = (bin) => {
    if (bin.location) {
      const key = bin.location.trim().toLowerCase().replace(/\s+/g, "_");

      const coordsMap = Object.fromEntries(
        Object.entries(governorateCoords).map(([k, v]) => [k.toLowerCase(), v])
      );

      return coordsMap[key] || null;
    }
    return null;
  };

  const getMarkerIcon = (fillLevel) => {
    if (fillLevel == null) return createColoredIcon("gray");
    if (fillLevel < 40) return createColoredIcon("green");
    if (fillLevel < 80) return createColoredIcon("orange");
    return createColoredIcon("red");
  };

  const getCardColorClass = (fillLevel) => {
    if (fillLevel == null) return "border-gray-300 bg-gray-200";
    if (fillLevel < 40) return "border-green-400 bg-green-200";
    if (fillLevel < 80) return "border-yellow-500 bg-yellow-200";
    return "border-red-500 bg-red-200";
  };

  

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-sans text-gray-800">
      {/* Sidebar + main content in flex-row */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-76 bg-white shadow-lg flex flex-col justify-between">
          <div>
            <div className="bg-emerald-600 text-white p-6 text-2xl font-extrabold tracking-wide">
              Nova CleanTech
            </div>
            <nav className="p-6 space-y-6">
              <div className="flex items-center gap-3 text-gray-700">
                <PinIcon className="text-emerald-600" size={20} />
                <span className="font-semibold ">{user?.email || "Loading..."}</span>
              </div>
              <button
                onClick={() => navigate("/stats")}
                className="mt-6 w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold shadow-md transition"
              >
                View Stats & Graphs
              </button>
              <button
                onClick={logout}
                className="mt-6 w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold shadow-md transition"
              >
                Logout
              </button>
            </nav>
          </div>
          <footer className="p-4 bg-emerald-600 text-white text-center text-xs">
            &copy; 2025 Nova CleanTech
          </footer>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 flex flex-col gap-6 overflow-hidden">
          {/* Top content: bins list + map */}
          <div className="flex flex-1 gap-6 overflow-hidden">
            {/* Bins List */}
            <section className="w-1/2 bg-white rounded-3xl shadow-xl p-8 overflow-y-auto h-full">
              <h2 className="text-3xl font-extrabold text-emerald-700 mb-8 tracking-wide">
                Assigned Bins
              </h2>
              {bins.length > 0 ? (
                bins.map((bin) => {
                  const fillLevel = bin.fill_level;
                  const cardColor = getCardColorClass(fillLevel);
                  return (
                    <div
                      key={bin.id}
                      className={`mb-6 p-5 border rounded-xl hover:shadow-lg transition-shadow ${cardColor}`}
                    >
                      <p className="text-lg font-semibold text-gray-800 mb-1">
                        Bin ID: <span className="font-normal">{bin.id}</span>
                      </p>
                      <p className="text-gray-700 mb-1">
                        Location: <span className="font-medium">{bin.location}</span>
                      </p>
                      <p className="text-gray-700 mb-1">
                        Supervisor:{" "}
                        <span className="font-medium">
                          {bin.supervisor_email || "N/A"}
                        </span>
                      </p>
                      <p className="text-gray-700 mb-1">
                        Fill Level:{" "}
                        <span className="font-bold">
                          {fillLevel != null ? (
                            <>
                              {fillLevel}% 🗑️{" "}
                              {fillLevel >= 80 && (
                                <span className="ml-3 text-red-700 font-extrabold animate-pulse">
                                  ⚠️ EMPTY NOW
                                </span>
                              )}
                            </>
                          ) : (
                            "No data"
                          )}
                        </span>
                      </p>
                      <p className="text-gray-700">
                        Coordinates:{" "}
                        <span className="font-mono">
                          {getBinCoords(bin)
                            ? `${getBinCoords(bin)[0].toFixed(4)}, ${getBinCoords(bin)[1].toFixed(4)}`
                            : "N/A"}
                        </span>
                      </p>
                    </div>
                  );
                })
              ) : (
                <p className="text-gray-400 italic">No bins assigned.</p>
              )}
            </section>

            {/* Map */}
            <section className="w-1/2 rounded-3xl shadow-xl overflow-hidden h-full">
              <MapContainer
                center={position}
                zoom={8}
                className="w-full h-full rounded-3xl"
                scrollWheelZoom={true}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={position}>
                  <Popup>Your Location</Popup>
                </Marker>
                {bins.map((bin) => {
                  const coords = getBinCoords(bin);
                  if (!coords) return null;
                  const icon = getMarkerIcon(bin.fill_level);
                  const pinColor =
                    bin.fill_level >= 80 ? "red" : bin.fill_level >= 40 ? "orange" : "green";

                  return (
                    <React.Fragment key={`${bin.id}-${bin.fill_level}`}>
                      <Marker position={coords} icon={icon}>
                        <Popup>
                          <strong>Bin ID:</strong> {bin.id}
                          <br />
                          <strong>Location:</strong> {bin.location}
                          <br />
                          <strong>Fill Level:</strong>{" "}
                          {bin.fill_level != null ? `${bin.fill_level}%` : "No data"}
                          {bin.fill_level >= 80 && (
                            <>
                              <br />
                              <span style={{ color: "red", fontWeight: "bold" }}>
                                ⚠️ Please empty this bin!
                              </span>
                            </>
                          )}
                        </Popup>
                      </Marker>
                      <CircleMarker
                        center={[coords[0] + 0.038, coords[1] + 0.002]}
                        radius={6}
                        color={pinColor}
                        fillColor={pinColor}
                        fillOpacity={1}
                        stroke={false}
                      />
                    </React.Fragment>
                  );
                })}
              </MapContainer>
            </section>
          </div>

          {/* Footer stats with margin-top */}



        </main>
      </div>
    </div>
  );
}
