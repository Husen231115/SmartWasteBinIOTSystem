
// // src/pages/Signup.jsx
// import React, { useContext, useState } from 'react';
// import { useNavigate, Link } from 'react-router-dom';
// import { AuthContext } from '../context/AuthContext';

// export default function Signup() {
//   const navigate = useNavigate();
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');
//   const [user_type, setUserType] = useState('user'); // Add this line
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/register`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//        // ...existing code...
// body: JSON.stringify({ email, password, user_type: 'employee' }),
// // ...existing code...
//       });
//       const data = await res.json();
//       if (!res.ok) throw new Error(data.message || 'Signup failed');
//       alert('Registered successfully. You can now log in.');
//       navigate('/login');
//     } catch (err) {
//       setError(err.message);
//     }
//   };

//   const handleGoogle = () => {
//     window.location.href = `${import.meta.env.VITE_API_URL}/auth/google`;
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-400 via-emerald-500 to-green-700">
//       <div className="bg-emerald-800 p-6 rounded-lg shadow-md w-full max-w-md">
//         <h2 className="text-2xl text-white font-semibold mb-4">Sign Up</h2>
//         {error && <p className="text-red-200 text-sm mb-2">{error}</p>}
//       <form onSubmit={handleSubmit}>
//   {/* User Type Selection */}
//   <div className="flex justify-center gap-4 mb-4">
//     <button
//       type="button"
//       className={`px-5 py-2 rounded-full font-bold transition border-2 ${
//         user_type === 'employee'
//           ? 'bg-lime-300 text-emerald-900 border-lime-400 shadow-lg scale-105'
//           : 'bg-white/20 text-white border-white/30 hover:bg-lime-200 hover:text-emerald-900'
//       }`}
//       onClick={() => setUserType('employee')}
//       aria-pressed={user_type === 'employee'}
//     >
//       Employee
//     </button>
//   </div>
//   <input
//     type="email"
//     placeholder="Email"
//     value={email}
//     onChange={(e) => setEmail(e.target.value)}
//     className="w-full p-2 mb-4 border rounded bg-white"
//     required
//   />
//   <input
//     type="password"
//     placeholder="Password"
//     value={password}
//     onChange={(e) => setPassword(e.target.value)}
//     className="w-full p-2 mb-4 border rounded bg-white"
//     required
//   />
//   <button
//     type="submit"
//     className="w-full bg-white text-black p-2 rounded hover:bg-emerald-300 hover:text-white font-bold transition"
//   >
//     Sign Up
//   </button>
// </form>
//         <button
//           type="button"
//           onClick={handleGoogle}
//           className="mt-4 w-full bg-white text-red-500 font-bold p-2 rounded hover:bg-white transition"
//         >
//           Continue with Google
//         </button>
//         <p className="mt-4 text-sm text-center text-white">
//           Already have an account?{' '}
//           <Link to="/login" className="underline">Login</Link>
//         </p>
//       </div>
//     </div>
//   );
// }