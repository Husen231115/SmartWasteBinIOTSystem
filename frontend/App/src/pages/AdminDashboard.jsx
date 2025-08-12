import { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from "../context/AuthContext";
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [bins, setBins] = useState([]);
  const [form, setForm] = useState({ email: '', password: '', role: '', location: '' });
  const [binForm, setBinForm] = useState({ location: '', assigned_employee_id: '' });
  const [editUserId, setEditUserId] = useState(null);
  const [editForm, setEditForm] = useState({ role: '', location: '' });
  const [editBinId, setEditBinId] = useState(null);
  const [editBinForm, setEditBinForm] = useState({ assigned_employee_id: '' });
  const [error, setError] = useState('');
  const { adminLogout } = useContext(AuthContext);
  const token = localStorage.getItem('adminToken');
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) navigate('/admin/login');
    // eslint-disable-next-line
  }, [token, navigate]);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401) {
        setError('Unauthorized. Please log in again.');
        adminLogout();
        navigate('/admin/login');
        return;
      }
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setUsers([]);
      setError('Network error fetching users.');
    }
  };

   const fetchSupervisors = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/supervisors`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401) {
        setError('Unauthorized. Please log in again.');
        adminLogout();
        navigate('/admin/login');
        return;
      }
      const data = await res.json();
      setSupervisors(Array.isArray(data) ? data : []);
    } catch (err) {
      setSupervisors([]);
      setError('Network error fetching supervisors.');
    }
  };

  const fetchBins = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/bins`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401) {
        setError('Unauthorized. Please log in again.');
        adminLogout();
        navigate('/admin/login');
        return;
      }
      const data = await res.json();
      setBins(Array.isArray(data) ? data : []);
    } catch (err) {
      setBins([]);
      setError('Network error fetching bins.');
    }
  };

  useEffect(() => {
    if (token) {
      fetchUsers();
      fetchSupervisors();
      fetchBins();
    }
    // eslint-disable-next-line
  }, [token]);

  // Add employee
  const handleAdd = async e => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add employee');
      setForm({ email: '', password: '', role: '', location: '' });
      fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  // Add bin
  const handleAddBin = async e => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/bins`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          location: binForm.location,
          assigned_employee_id: binForm.assigned_employee_id || null
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add bin');
      setBinForm({ location: '', assigned_employee_id: '' });
      fetchBins();
      fetchSupervisors();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete employee
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/users/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete employee');
      fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  // Start editing employee
  const startEdit = (user) => {
    setEditUserId(user.id);
    setEditForm({ role: user.role, location: user.location });
  };

  // Save edited employee
  const handleEditSave = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/users/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(editForm)
      });
      if (!res.ok) throw new Error('Failed to update employee');
      setEditUserId(null);
      fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete bin
const handleDeleteBin = async (id) => {
  if (!window.confirm("Are you sure you want to delete this bin?")) return;
  try {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/bins/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    let data = {};
    const contentType = res.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      data = await res.json();
    }
    if (!res.ok) throw new Error(data.error || 'Failed to delete bin');
    fetchBins();
  } catch (err) {
    setError(err.message);
  }
};

  // Start editing bin assignment
  const startEditBin = (bin) => {
    setEditBinId(bin.id);
    setEditBinForm({ assigned_employee_id: bin.assigned_employee_id || '' });
  };

  // Save edited bin assignment
  const handleEditBinSave = async (id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admin/bins/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ assigned_employee_id: editBinForm.assigned_employee_id || null })
      });
      if (!res.ok) throw new Error('Failed to update bin assignment');
      setEditBinId(null);
      fetchBins();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-lime-200 via-emerald-200 to-green-300 flex flex-col items-center py-10 relative overflow-x-auto">
      <div className="absolute top-0 left-0 w-96 h-96 bg-lime-300 opacity-30 rounded-full filter blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-400 opacity-20 rounded-full filter blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute top-1/2 left-1/2 w-[60vw] h-[30vh] bg-gradient-to-r from-lime-100 via-white to-emerald-100 opacity-40 rounded-full filter blur-2xl -translate-x-1/2 -translate-y-1/2 -z-10"></div>

      <div className="w-full max-w-7xl bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border-4 border-lime-200/40 p-8 relative z-10">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-5xl font-extrabold bg-gradient-to-r from-lime-600 via-emerald-600 to-green-700 bg-clip-text text-transparent drop-shadow-lg tracking-tight">
            Admin Dashboard
          </h1>
          <Link
  to="/admin/candidates"
  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
>
  View Job Candidates
</Link>

          <button
            onClick={adminLogout}
            className="bg-gradient-to-r from-emerald-500 to-lime-400 text-white px-8 py-3 rounded-2xl shadow-lg font-bold text-lg hover:scale-105 hover:from-lime-400 hover:to-emerald-500 transition-all"
          >
            Logout
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-10 mb-10">
          {/* Add Employee */}
          <div className="bg-white/80 rounded-2xl shadow-xl p-8 border-2 border-lime-200">
            <h2 className="text-2xl font-bold text-emerald-700 mb-4">Add Employee</h2>
            <form onSubmit={handleAdd} className="flex flex-col gap-4">
              <input name="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required className="p-3 border-2 border-lime-200 rounded-xl focus:ring-2 focus:ring-lime-300 text-lg" />
              <input name="password" placeholder="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required className="p-3 border-2 border-lime-200 rounded-xl focus:ring-2 focus:ring-lime-300 text-lg" />
              <input name="role" placeholder="Role" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} required className="p-3 border-2 border-lime-200 rounded-xl focus:ring-2 focus:ring-lime-300 text-lg" />
              <input name="location" placeholder="Location" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} required className="p-3 border-2 border-lime-200 rounded-xl focus:ring-2 focus:ring-lime-300 text-lg" />
              <button type="submit" className="bg-gradient-to-r from-emerald-500 to-lime-400 text-white font-bold py-3 rounded-xl shadow hover:scale-105 transition-all text-lg">Add</button>
            </form>
          </div>
          {/* Add Bin */}
          <div className="bg-white/80 rounded-2xl shadow-xl p-8 border-2 border-lime-200">
            <h2 className="text-2xl font-bold text-emerald-700 mb-4">Add Bin</h2>
            <form onSubmit={handleAddBin} className="flex flex-col gap-4">
              <input
                name="location"
                placeholder="Location"
                value={binForm.location}
                onChange={e => setBinForm({ ...binForm, location: e.target.value })}
                required
                className="p-3 border-2 border-lime-200 rounded-xl focus:ring-2 focus:ring-lime-300 text-lg"
              />
              <select
                name="assigned_employee_id"
                value={binForm.assigned_employee_id}
                onChange={e => setBinForm({ ...binForm, assigned_employee_id: e.target.value })}
                className="p-3 border-2 border-lime-200 rounded-xl focus:ring-2 focus:ring-lime-300 text-lg"
              >
                <option value="">Unassigned</option>
                {supervisors.map(u => (
                  <option key={u.id} value={u.id}>{u.email}</option>
                ))}
              </select>
              <button type="submit" className="bg-gradient-to-r from-emerald-500 to-lime-400 text-white font-bold py-3 rounded-xl shadow hover:scale-105 transition-all text-lg">Add Bin</button>
            </form>
          </div>
        </div>

        {error && <div className="text-red-500 mb-6 text-center font-semibold text-lg">{error}</div>}

      <div className="space-y-10">
  {/* Employees Table */}
  <div className="bg-white/90 rounded-2xl shadow-xl p-8 border-2 border-lime-200">
    <h2 className="text-2xl font-bold text-emerald-700 mb-6">Employees</h2>
    <table className="w-full table-auto text-lg bg-white/90 rounded shadow-xl">
      <thead>
        <tr>
          <th className="p-4 text-emerald-800 text-xl text-left">Email</th>
          <th className="p-4 text-emerald-800 text-xl text-left">Role</th>
          <th className="p-4 text-emerald-800 text-xl text-left">Location</th>
          <th className="p-4 text-emerald-800 text-xl text-left">Actions</th>
        </tr>
      </thead>
      <tbody>
        {users.map(u => (
          <tr key={u.id} className="align-top">
            <td className="p-4">{u.email}</td>
            <td className="p-4">
              {editUserId === u.id ? (
                <input
                  value={editForm.role}
                  onChange={e => setEditForm({ ...editForm, role: e.target.value })}
                  className="border p-2 rounded text-lg w-full"
                />
              ) : u.role}
            </td>
            <td className="p-4">
              {editUserId === u.id ? (
                <input
                  value={editForm.location}
                  onChange={e => setEditForm({ ...editForm, location: e.target.value })}
                  className="border p-2 rounded text-lg w-full"
                />
              ) : u.location}
            </td>
            <td className="p-4 flex gap-2 flex-wrap">
              {editUserId === u.id ? (
                <>
                  <button onClick={() => handleEditSave(u.id)} className="bg-gradient-to-r from-lime-400 to-emerald-500 text-white px-4 py-2 rounded shadow hover:scale-105 transition">Save</button>
                  <button onClick={() => setEditUserId(null)} className="bg-gray-300 text-gray-700 px-4 py-2 rounded shadow hover:scale-105 transition">Cancel</button>
                </>
              ) : (
                <>
                  <button onClick={() => startEdit(u)} className="bg-gradient-to-r from-blue-400 to-emerald-400 text-white px-4 py-2 rounded shadow hover:scale-105 transition">Edit</button>
                  <button onClick={() => handleDelete(u.id)} className="bg-gradient-to-r from-red-400 to-rose-500 text-white px-4 py-2 rounded shadow hover:scale-105 transition">Delete</button>
                </>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>

  {/* Bins Table */}
  <div className="bg-white/90 rounded-2xl shadow-xl p-8 border-2 border-lime-200">
    <h2 className="text-2xl font-bold text-emerald-700 mb-6">Bins</h2>
    <table className="w-full table-auto text-lg bg-white/90 rounded shadow-xl">
      <thead>
        <tr>
          <th className="p-4 text-emerald-800 text-xl text-left">ID</th>
          <th className="p-4 text-emerald-800 text-xl text-left">Location</th>
          <th className="p-4 text-emerald-800 text-xl text-left">Assigned Employee</th>
          <th className="p-4 text-emerald-800 text-xl text-left">Actions</th>
        </tr>
      </thead>
      <tbody>
        {bins.map(b => (
          <tr key={b.id} className="align-top">
            <td className="p-4">{b.id}</td>
            <td className="p-4">{b.location}</td>
            <td className="p-4">
              {editBinId === b.id ? (
                <select
                  value={editBinForm.assigned_employee_id}
                  onChange={e => setEditBinForm({ assigned_employee_id: e.target.value })}
                  className="border p-2 rounded text-lg w-full"
                >
                  <option value="">Unassigned</option>
                  {supervisors.map(u => (
                    <option key={u.id} value={u.id}>{u.email}</option>
                  ))}
                </select>
              ) : (
                b.assigned_employee_id
                  ? supervisors.find(u => String(u.id) === String(b.assigned_employee_id))?.email
                  : 'Unassigned'
              )}
            </td>
            <td className="p-4 flex gap-2 flex-wrap">
              {editBinId === b.id ? (
                <>
                  <button onClick={() => handleEditBinSave(b.id)} className="bg-gradient-to-r from-lime-400 to-emerald-500 text-white px-4 py-2 rounded shadow hover:scale-105 transition">Save</button>
                  <button onClick={() => setEditBinId(null)} className="bg-gray-300 text-gray-700 px-4 py-2 rounded shadow hover:scale-105 transition">Cancel</button>
                </>
              ) : (
                <>
                  <button onClick={() => startEditBin(b)} className="bg-gradient-to-r from-blue-400 to-emerald-400 text-white px-4 py-2 rounded shadow hover:scale-105 transition">Edit</button>
                  <button onClick={() => handleDeleteBin(b.id)} className="bg-gradient-to-r from-red-400 to-rose-500 text-white px-4 py-2 rounded shadow hover:scale-105 transition">Delete</button>
                </>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>
        </div>
      </div>
  );
}