// import React, { useState, useEffect } from "react";
// import axios from "axios";

// // UserManager component - displays users and provides functionality to create new users
// function UserManager() {
//   // State variables
//   const [users, setUsers] = useState([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [error, setError] = useState(null);
//   const [isFormVisible, setIsFormVisible] = useState(false);
//   const [name, setName] = useState("");

//   // API base URL from environment variable
//   const API_BASE = import.meta.env?.VITE_API_BASE_URL || "http://localhost:4000";
//   // Set axios default headers
//   axios.defaults.headers.common['Content-Type'] = 'application/json';

//   // Function to fetch all users
//   const fetchUsers = async () => {
//     setIsLoading(true);
//     setError(null);
//     try {
//       // Direct API call using axios
//       console.log('Fetching users from:', `${API_BASE}/api/users`);
//       const response = await axios.get(`${API_BASE}/api/users`);
//       const data = response.data || [];

//       // Format data for frontend
//       const formattedData = data.map((u) => ({
//         id: u._id || u.id,
//         name: u.name,
//         createdAt: u.createdAt,
//         updatedAt: u.updatedAt,
//       }));

//       setUsers(formattedData);
//     } catch (err) {
//       console.error(err);
//       setError(
//         err?.response?.data?.message ||
//           "Failed to load users. Please try again later."
//       );
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Fetch users when component mounts
//   useEffect(() => {
//     fetchUsers();
//   }, []);

//   // Function to create a new user
//   const handleCreateUser = async (e) => {
//     e.preventDefault();
//     const trimmed = name.trim();
//     if (!trimmed) {
//       setError("Name is required.");
//       return;
//     }

//     setIsSubmitting(true);
//     setError(null);
//     try {
//       // Direct API call using axios
//       console.log('Creating user at:', `${API_BASE}/api/users`, { name: trimmed });
//       const response = await axios.post(`${API_BASE}/api/users`, { name: trimmed });
//       const userData = response.data;

//       // Format new user data
//       const newUser = {
//         id: userData._id || userData.id,
//         name: userData.name,
//         createdAt: userData.createdAt,
//         updatedAt: userData.updatedAt
//       };

//       // Optimistic update - update UI immediately
//       setUsers((prev) => [newUser, ...prev]);
//       // Reset form
//       setIsFormVisible(false);
//       setName("");
//     } catch (err) {
//       console.error(err);
//       setError(err?.response?.data?.message || "Failed to create user.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   // Function to close the form
//   const closeForm = () => {
//     setIsFormVisible(false);
//     setName("");
//     setError(null);
//   };

//   // Function to format date
//   const formatDate = (s) => (s ? new Date(s).toLocaleString() : "—");

//   return (
//     <div className="user-manager">
//       {/* Header section */}
//       <div className="header-section">
//         <h2>User Management</h2>
//         {!isFormVisible && (
//           <button
//             className="btn btn-primary toggle-form-btn"
//             onClick={() => setIsFormVisible(true)}
//           >
//             Add New User
//           </button>
//         )}
//       </div>

//       {/* Error message */}
//       {error && (
//         <div className="error-message" role="alert">
//           {error}
//         </div>
//       )}

//       {/* Form or users list */}
//       {isFormVisible ? (
//         // New user form
//         <div className="form-container">
//           <h3>Add New User</h3>
//           <form onSubmit={handleCreateUser}>
//             <div className="form-group">
//               <label htmlFor="name">Name</label>
//               <input
//                 id="name"
//                 className="form-control"
//                 value={name}
//                 onChange={(e) => setName(e.target.value)}
//                 placeholder="Enter name"
//                 required
//               />
//             </div>

//             <div className="form-actions">
//               <button
//                 type="button"
//                 className="btn btn-danger"
//                 onClick={closeForm}
//                 disabled={isSubmitting}
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 className="btn btn-success"
//                 disabled={isSubmitting}
//               >
//                 {isSubmitting ? "Creating..." : "Create"}
//               </button>
//             </div>
//           </form>
//         </div>
//       ) : isLoading ? (
//         // Loading state
//         <div className="loading">
//           <div className="loading-spinner"></div>
//           <p>Loading users...</p>
//         </div>
//       ) : (
//         // Users list
//         <div className="users-container">
//           {users.length === 0 ? (
//             <div className="empty-state">
//               <p>No users found. Create your first user!</p>
//             </div>
//           ) : (
//             <div className="users-grid">
//               {users.map((user) => (
//                 <div key={user.id} className="user-card">
//                   <h3>{user.name}</h3>
//                   <div className="user-details">
//                     <p>Created: {formatDate(user.createdAt)}</p>
//                     <p>Updated: {formatDate(user.updatedAt)}</p>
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

// export default UserManager;
// src/components/UserManager.jsx

import React, { useState, useEffect } from "react";
import axios from "axios";

export default function UserManager() {
  // ---- State ----
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [name, setName] = useState("");
  const [editName, setEditName] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  // ---- API base (env ya fallback) ----
  const API_BASE =
    import.meta.env?.VITE_API_BASE_URL || "http://localhost:4000";

  // Ek chhota axios instance (clean routes ke liye)
  const api = axios.create({
    baseURL: API_BASE,
    headers: { "Content-Type": "application/json" },
  });

  // ---- GET: sab users laao ----
  const fetchUsers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await api.get("/api/users");
      // _id/id map
      const formatted = (data || []).map((u) => ({
        id: u._id || u.id,
        name: u.name,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      }));
      setUsers(formatted);
    } catch (err) {
      console.error(err);
      setError(
        err?.response?.data?.message ||
          "Failed to load users. Please try again later."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- POST: naya user banao ----
  const handleCreateUser = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Name is required.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const { data } = await api.post("/api/users", { name: trimmed });
      const newUser = {
        id: data._id || data.id,
        name: data.name,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
      // Optimistic update
      setUsers((prev) => [newUser, ...prev]);
      setIsFormVisible(false);
      setName("");
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Failed to create user.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEdit = (user) => {
    setEditingId(user.id);
    setEditName(user.name || "");
    setError(null);
  };
  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
  };
  const handleUpdateUser = async (e) => {
    e.preventDefault();
    const trimmed = (editName || "").trim();
    if (!trimmed) {
      setError("Name is required.");
      return;
    }
    setUpdatingId(editingId);
    setError(null);
    try {
      const { data } = await api.put(`/api/users/${editingId}`, {
        name: trimmed,
      });
      // Update list in-place
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingId
            ? { ...u, name: data.name, updatedAt: data.updatedAt }
            : u
        )
      );
      cancelEdit();
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Failed to update user.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteUser = async (userId) => {
    // simple confirm (chahe to custom modal bana sakte ho)
    const ok = window.confirm("Are you sure you want to delete this user?");
    if (!ok) return;
    setError(null);
    setDeletingId(userId);
    try {
      await api.delete(`/api/users/${userId}`);
      // Optimistic remove
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      // Agar edit mode me same user open tha, to close edit
      if (editingId === userId) {
        setEditingId(null);
        setEditName("");
      }
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Failed to delete user.");
    } finally {
      setDeletingId(null);
    }
  };
  const closeForm = () => {
    setIsFormVisible(false);
    setName("");
    setError(null);
  };

  const formatDate = (s) => (s ? new Date(s).toLocaleString() : "—");

  return (
    <div className="user-manager">
      <div className="header-section">
        <h2>User Management</h2>
        {!isFormVisible && (
          <button
            className="btn btn-primary"
            onClick={() => setIsFormVisible(true)}
          >
            Add New User
          </button>
        )}
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {isFormVisible ? (
        <div className="form-container">
          <h3>Add New User</h3>
          <form onSubmit={handleCreateUser}>
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter name"
                required
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-danger"
                onClick={closeForm}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-success"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating..." : "Create"}
              </button>
            </div>
          </form>
        </div>
      ) : isLoading ? (
        <div className="loading">
          <div className="loading-spinner" />
          <p>Loading users...</p>
        </div>
      ) : (
        <div className="users-container">
          {users.length === 0 ? (
            <div className="empty-state">
              <p>No users found. Create your first user!</p>
            </div>
          ) : (
            <div className="users-grid">
              {users.map((u) => (
                <div key={u.id} className="user-card">
                  {editingId === u.id ? (
                    <form onSubmit={handleUpdateUser} className="edit-inline">
                      <input
                        className="form-control"
                        value={editName}
                        autoFocus
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Enter name"
                      />
                      <div className="form-actions">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={cancelEdit}
                          disabled={updatingId === u.id}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="btn btn-success"
                          disabled={updatingId === u.id}
                        >
                          {updatingId === u.id ? "Saving..." : "Save"}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <h3 className="user-name">{u.name}</h3>
                      <div
                        className="btn-row"
                        style={{ display: "flex", gap: 8 }}
                      >
                        <button
                          className="btn btn-outline"
                          onClick={() => startEdit(u)}
                          disabled={deletingId === u.id}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDeleteUser(u.id)}
                          disabled={deletingId === u.id}
                        >
                          {deletingId === u.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </>
                  )}{" "}
                  <div className="user-details">
                    <p>Created: {formatDate(u.createdAt)}</p>
                    <p>Updated: {formatDate(u.updatedAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
