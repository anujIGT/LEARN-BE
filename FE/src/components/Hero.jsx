// import React, { useState, useEffect } from "react";
// import { getUsers, createUser } from "../services/users";

// // Hero component - users ko pradarshit karta hai aur naye users banane ki suvidha deta hai
// function Hero() {
//   // State variables
//   const [users, setUsers] = useState([]); // Users ki list
//   const [isLoading, setIsLoading] = useState(true); // Loading status
//   const [isSubmitting, setIsSubmitting] = useState(false); // Form submit status
//   const [error, setError] = useState(null); // Error message
//   const [isFormVisible, setIsFormVisible] = useState(false); // Form dikhane ka status
//   const [name, setName] = useState(""); // Naya user naam

//   // Sabhi users ko fetch karne ka function
//   const fetchUsers = async () => {
//     setIsLoading(true);
//     setError(null);
//     try {
//       // users.js service se API call
//       const data = await getUsers(); // GET /api/users
//       setUsers(data);
//     } catch (err) {
//       console.error(err);
//       setError(
//         err?.response?.data?.message ||
//           "Users ko load karne mein samasya hui. Kripya baad mein punah prayas karein."
//       );
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Component mount hone par users fetch karein
//   useEffect(() => {
//     fetchUsers();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // Naya user banane ka function
//   const handleCreateUser = async (e) => {
//     e.preventDefault();
//     const trimmed = name.trim();
//     if (!trimmed) {
//       setError("Naam avashyak hai.");
//       return;
//     }

//     setIsSubmitting(true);
//     setError(null);
//     try {
//       // users.js service se API call
//       const newUser = await createUser(trimmed); // POST /api/users {name}
//       // Optimistic update - UI turant update karein
//       setUsers((prev) => [newUser, ...prev]);
//       // Form reset karein
//       setIsFormVisible(false);
//       setName("");
//     } catch (err) {
//       console.error(err);
//       setError(err?.response?.data?.message || "User banane mein samasya hui.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   // Form band karne ka function
//   const closeForm = () => {
//     setIsFormVisible(false);
//     setName("");
//     setError(null);
//   };

//   // Date ko format karne ka function
//   const formatDate = (s) => (s ? new Date(s).toLocaleString() : "—");

//   return (
//     <div>
//       {/* Header section */}
//       <div className="flex justify-between items-center mb-1">
//         <h2>Users Manager</h2>
//         {!isFormVisible && (
//           <button
//             className="btn btn-primary"
//             onClick={() => setIsFormVisible(true)}
//           >
//             Create New User
//           </button>
//         )}
//       </div>

//       {/* Error message */}
//       {error && (
//         <div className="alert alert-error" role="alert">
//           {error}
//         </div>
//       )}

//       {/* Form ya users list dikhayein */}
//       {isFormVisible ? (
//         // Naya user form
//         <div className="card">
//           <h3>Create New User</h3>
//           <form onSubmit={handleCreateUser}>
//             <div className="form-group">
//               <label htmlFor="name">Name</label>
//               <input
//                 id="name"
//                 value={name}
//                 onChange={(e) => setName(e.target.value)}
//                 placeholder="Enter name"
//                 required
//               />
//             </div>

//             <div className="form-actions">
//               <button
//                 type="button"
//                 className="btn btn-secondary"
//                 onClick={closeForm}
//                 disabled={isSubmitting}
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 className="btn btn-primary"
//                 disabled={isSubmitting}
//               >
//                 {isSubmitting ? "Creating..." : "Create"}
//               </button>
//             </div>
//           </form>
//         </div>
//       ) : isLoading ? (
//         // Loading state
//         <div className="text-center">
//           <p>Loading users...</p>
//         </div>
//       ) : (
//         // Users list
//         <div>
//           {users.length === 0 ? (
//             <div className="text-center">
//               <p>No users found. Create your first user!</p>
//             </div>
//           ) : (
//             <div className="grid">
//               {users.map((u) => (
//                 <div key={u.id} className="card">
//                   <h3>{u.name}</h3>
//                   <div className="text-sm">
//                     <p>Created: {formatDate(u.createdAt)}</p>
//                     <p>Updated: {formatDate(u.updatedAt)}</p>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

// export default Hero;
