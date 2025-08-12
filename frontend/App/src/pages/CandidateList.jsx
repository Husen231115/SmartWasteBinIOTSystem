import React, { useEffect, useState } from "react";
import axios from "axios";

function formatTimeSince(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

function exportToCsv(filename, rows) {
  if (!rows || !rows.length) return;

  const separator = ",";
  const keys = Object.keys(rows[0]);

  const csvContent =
    keys.join(separator) +
    "\n" +
    rows
      .map(row => {
        return keys
          .map(k => {
            let cell = row[k] === null || row[k] === undefined ? "" : row[k];
            cell = cell instanceof Date ? cell.toISOString() : cell.toString();
            cell = cell.replace(/"/g, '""'); // Escape quotes
            if (cell.search(/("|,|\n)/g) >= 0) cell = `"${cell}"`;
            return cell;
          })
          .join(separator);
      })
      .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

export default function CandidateList() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination state per category
  const [pageWaiting, setPageWaiting] = useState(1);
  const [pageAccepted, setPageAccepted] = useState(1);
  const [pageRejected, setPageRejected] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    async function fetchCandidates() {
      try {
        const adminToken = localStorage.getItem("adminToken");
        const res = await axios.get("http://localhost:4000/api/candidates", {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (Array.isArray(res.data)) {
          setCandidates(res.data);
        } else {
          setError("No candidates found");
        }
      } catch {
        setError("Failed to load candidates");
      } finally {
        setLoading(false);
      }
    }
    fetchCandidates();
  }, []);

  async function updateStatus(id, status) {
    try {
      const adminToken = localStorage.getItem("adminToken");
      await axios.put(
        `http://localhost:4000/api/candidates/${id}/status`,
        { status },
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    } catch {
      alert("Failed to update status");
    }
  }

  if (loading) return <p>Loading candidates...</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (candidates.length === 0) return <p>No candidates available.</p>;

  const accepted = candidates.filter((c) => c.status === "accepted");
  const rejected = candidates.filter((c) => c.status === "rejected");
  const waiting = candidates.filter((c) => !c.status || c.status === "pending");

  const filtered = (list) =>
    list.filter(
      (c) =>
        (c.name && c.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (c.role && c.role.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (c.phone && c.phone.toLowerCase().includes(searchTerm.toLowerCase()))
    );

  // Pagination helpers
  const paginate = (list, page) => {
    const start = (page - 1) * itemsPerPage;
    return list.slice(start, start + itemsPerPage);
  };
  const pageCount = (list) => Math.ceil(list.length / itemsPerPage);

  // Handle page changes
  const changePage = (setter, page, max) => {
    if (page < 1 || page > max) return;
    setter(page);
  };

  return (
    <div className="max-w-6xl mx-auto p-6 bg-gray-50 rounded-lg shadow-lg">
      <h2 className="text-3xl font-bold mb-4 text-gray-800">Candidate Dashboard</h2>

      <div className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Search by name, email, role, or phone..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPageWaiting(1);
            setPageAccepted(1);
            setPageRejected(1);
          }}
          className="flex-grow px-4 py-2 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button
          onClick={() => setSearchTerm("")}
          className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
          title="Clear search"
        >
          Clear
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8 text-center">
        <div className="p-4 bg-white rounded-lg shadow">
          <p className="text-sm text-gray-500">Received CVs</p>
          <p className="text-2xl font-semibold">{candidates.length}</p>
        </div>
        <div className="p-4 bg-white rounded-lg shadow border-l-4 border-green-500">
          <p className="text-sm text-gray-500">Accepted</p>
          <p className="text-2xl font-semibold text-green-600">{accepted.length}</p>
        </div>
        <div className="p-4 bg-white rounded-lg shadow border-l-4 border-red-500">
          <p className="text-sm text-gray-500">Rejected</p>
          <p className="text-2xl font-semibold text-red-600">{rejected.length}</p>
        </div>
        <div className="p-4 bg-white rounded-lg shadow border-l-4 border-yellow-500">
          <p className="text-sm text-gray-500">Waiting</p>
          <p className="text-2xl font-semibold text-yellow-600">{waiting.length}</p>
        </div>
      </div>

      {/* Waiting List */}
      <section className="mb-10">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-semibold text-yellow-600">Waiting List</h3>
          <button
            onClick={() =>
              exportToCsv(
                "waiting_candidates.csv",
                filtered(waiting).map(({ id, name, email, phone, role, status, created_at, cv_url }) => ({
                  id,
                  name,
                  email,
                  phone,
                  role,
                  status,
                  created_at,
                  cv_url,
                }))
              )
            }
            className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
            title="Export Waiting Candidates CSV"
          >
            Export CSV
          </button>
        </div>
        {paginate(filtered(waiting), pageWaiting).length > 0 ? (
          <ul className="space-y-4">
            {paginate(filtered(waiting), pageWaiting).map(({ id, name, email, phone, role, cv_url, created_at }) => (
              <li
                key={id}
                className="border rounded p-4 bg-white shadow-sm flex justify-between items-center"
              >
                <div>
                  <h4 className="text-lg font-medium">{name || email || "Unnamed"}</h4>
                  <p className="text-sm text-gray-500">Role: {role}</p>
                  <p className="text-sm text-gray-500">Phone: {phone || "N/A"}</p>
                  <p className="text-xs text-gray-400">Submitted: {created_at ? formatTimeSince(created_at) : "N/A"}</p>
                  {cv_url && (
                    <a
                      href={`http://localhost:4000/uploads/cvs/${cv_url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline text-sm"
                    >
                      View CV
                    </a>
                  )}
                </div>
                <div className="space-x-2">
                  <button
                    onClick={() => updateStatus(id, "accepted")}
                    className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => updateStatus(id, "rejected")}
                    className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                  >
                    Reject
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-400 italic">No waiting candidates.</p>
        )}

        {/* Pagination */}
        {pageCount(filtered(waiting)) > 1 && (
          <div className="flex justify-center items-center space-x-3 mt-4">
            <button
              onClick={() => changePage(setPageWaiting, pageWaiting - 1, pageCount(filtered(waiting)))}
              disabled={pageWaiting === 1}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Prev
            </button>
            <span>
              Page {pageWaiting} of {pageCount(filtered(waiting))}
            </span>
            <button
              onClick={() => changePage(setPageWaiting, pageWaiting + 1, pageCount(filtered(waiting)))}
              disabled={pageWaiting === pageCount(filtered(waiting))}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </section>

      {/* Accepted Section */}
      <section className="mb-10">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-semibold text-green-600">Accepted</h3>
          <button
            onClick={() =>
              exportToCsv(
                "accepted_candidates.csv",
                filtered(accepted).map(({ id, name, email, phone, role, status, created_at, cv_url }) => ({
                  id,
                  name,
                  email,
                  phone,
                  role,
                  status,
                  created_at,
                  cv_url,
                }))
              )
            }
            className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
            title="Export Accepted Candidates CSV"
          >
            Export CSV
          </button>
        </div>
        {paginate(filtered(accepted), pageAccepted).length > 0 ? (
          <ul className="space-y-4">
            {paginate(filtered(accepted), pageAccepted).map(({ id, name, email, phone, role, cv_url, created_at }) => (
              <li
                key={id}
                className="border-l-4 border-green-500 rounded p-4 bg-white shadow-sm flex justify-between items-center"
              >
                <div>
                  <h4 className="text-lg font-medium">{name || email || "Unnamed"}</h4>
                  <p className="text-sm text-gray-500">Role: {role}</p>
                  <p className="text-sm text-gray-500">Phone: {phone || "N/A"}</p>
                  <p className="text-xs text-gray-400">Submitted: {created_at ? formatTimeSince(created_at) : "N/A"}</p>
                  {cv_url && (
                    <a
                      href={`http://localhost:4000/uploads/cvs/${cv_url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline text-sm"
                    >
                      View CV
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-400 italic">No accepted candidates yet.</p>
        )}

        {/* Pagination */}
        {pageCount(filtered(accepted)) > 1 && (
          <div className="flex justify-center items-center space-x-3 mt-4">
            <button
              onClick={() => changePage(setPageAccepted, pageAccepted - 1, pageCount(filtered(accepted)))}
              disabled={pageAccepted === 1}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Prev
            </button>
            <span>
              Page {pageAccepted} of {pageCount(filtered(accepted))}
            </span>
            <button
              onClick={() => changePage(setPageAccepted, pageAccepted + 1, pageCount(filtered(accepted)))}
              disabled={pageAccepted === pageCount(filtered(accepted))}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </section>

      {/* Rejected Section */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-semibold text-red-600">Rejected</h3>
          <button
            onClick={() =>
              exportToCsv(
                "rejected_candidates.csv",
                filtered(rejected).map(({ id, name, email, phone, role, status, created_at, cv_url }) => ({
                  id,
                  name,
                  email,
                  phone,
                  role,
                  status,
                  created_at,
                  cv_url,
                }))
              )
            }
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
            title="Export Rejected Candidates CSV"
          >
            Export CSV
          </button>
        </div>
        {paginate(filtered(rejected), pageRejected).length > 0 ? (
          <ul className="space-y-4">
            {paginate(filtered(rejected), pageRejected).map(({ id, name, email, phone, role, cv_url, created_at }) => (
              <li
                key={id}
                className="border-l-4 border-red-500 rounded p-4 bg-white shadow-sm flex justify-between items-center"
              >
                <div>
                  <h4 className="text-lg font-medium">{name || email || "Unnamed"}</h4>
                  <p className="text-sm text-gray-500">Role: {role}</p>
                  <p className="text-sm text-gray-500">Phone: {phone || "N/A"}</p>
                  <p className="text-xs text-gray-400">Submitted: {created_at ? formatTimeSince(created_at) : "N/A"}</p>
                  {cv_url && (
                    <a
                      href={`http://localhost:4000/uploads/cvs/${cv_url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline text-sm"
                    >
                      View CV
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-400 italic">No rejected candidates.</p>
        )}

        {/* Pagination */}
        {pageCount(filtered(rejected)) > 1 && (
          <div className="flex justify-center items-center space-x-3 mt-4">
            <button
              onClick={() => changePage(setPageRejected, pageRejected - 1, pageCount(filtered(rejected)))}
              disabled={pageRejected === 1}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Prev
            </button>
            <span>
              Page {pageRejected} of {pageCount(filtered(rejected))}
            </span>
            <button
              onClick={() => changePage(setPageRejected, pageRejected + 1, pageCount(filtered(rejected)))}
              disabled={pageRejected === pageCount(filtered(rejected))}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
