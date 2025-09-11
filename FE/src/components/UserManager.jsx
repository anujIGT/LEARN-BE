import React, { useState, useEffect, useRef } from "react";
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

  // Top "Post" uploader (optional)
  const [postTitle, setPostTitle] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(""); // local preview URL
  const [serverImageUrl, setServerImageUrl] = useState(""); // uploaded img from server
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Per-user upload states
  const [userFiles, setUserFiles] = useState({}); // { [userId]: File }
  const [userPreviews, setUserPreviews] = useState({}); // { [userId]: objectURL }
  const [uploadingFor, setUploadingFor] = useState(null); // userId currently uploading

  // ---- API base (env ya fallback) ----
  const API_BASE =
    import.meta.env?.VITE_API_BASE_URL || "http://localhost:4000";

  // Axios instance for JSON requests
  const api = axios.create({
    baseURL: API_BASE,
    headers: { "Content-Type": "application/json" },
  });

  // --- Helpers: URL normalize (absolute/relative/imageName -> absolute) ---
  const toFullUrl = (base, pathOrUrl) => {
    if (!pathOrUrl) return "";
    try {
      // If already absolute (http/https), new URL returns same
      return new URL(pathOrUrl, base).toString();
    } catch {
      const b = String(base || "").replace(/\/+$/, "");
      const p = String(pathOrUrl || "").replace(/^\/+/, "");
      return `${b}/${p}`;
    }
  };

  const normalizeUserImage = (u) => {
    // priority: absolute imageUrl -> relative imagePath -> imageName
    if (u?.imageUrl) return u.imageUrl;
    if (u?.imagePath) return toFullUrl(API_BASE, u.imagePath);
    if (u?.imageName) return toFullUrl(API_BASE, `/uploads/${u.imageName}`);
    return "";
  };

  const normalizeUploadResponse = (data) => {
    const built =
      data?.imageUrl ||
      (data?.imagePath ? toFullUrl(API_BASE, data.imagePath) : "") ||
      (data?.imageName
        ? toFullUrl(API_BASE, `/uploads/${data.imageName}`)
        : "");
    if (!built) return "";
    return `${built}${built.includes("?") ? "&" : "?"}t=${Date.now()}`;
  };

  // Build local preview for top uploader
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // ---- GET: users ----
  const fetchUsers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await api.get("/api/users");
      const formatted = (data || []).map((u) => ({
        id: u._id || u.id,
        name: u.name,
        imageUrl:
          u.imageUrl ||
          (u.imageName ? `${API_BASE}/uploads/${u.imageName}` : ""),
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
  }, []);

  // --------- Top "Post" uploader handlers (optional) ----------
  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    setFile(f || null);
    setServerImageUrl(""); // new selection → clear old server image
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please choose an image.");
      return;
    }
    setIsUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("title", postTitle || "Untitled");
      form.append("image", file);
      const { data } = await axios.post(`${API_BASE}/api/posts`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const url = normalizeUploadResponse(data);
      setServerImageUrl(url);

      // Clear local preview + input
      setPreview("");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Upload failed.");
    } finally {
      setIsUploading(false);
    }
  };

  // --------- Per-user uploader handlers ----------
  const handleUserFileChange = (userId, e) => {
    const f = e.target.files?.[0] || null;
    setUserFiles((m) => ({ ...m, [userId]: f }));

    // revoke older preview if any
    if (userPreviews[userId]) URL.revokeObjectURL(userPreviews[userId]);

    if (f) {
      const url = URL.createObjectURL(f);
      setUserPreviews((m) => ({ ...m, [userId]: url }));
    } else {
      setUserPreviews((m) => ({ ...m, [userId]: "" }));
    }
  };

  const clearUserSelection = (userId) => {
    if (userPreviews[userId]) URL.revokeObjectURL(userPreviews[userId]);
    setUserPreviews((m) => ({ ...m, [userId]: "" }));
    setUserFiles((m) => ({ ...m, [userId]: null }));
  };

  const handleUploadUserImage = async (userId) => {
    const f = userFiles[userId];
    if (!f) {
      setError("Please choose an image for this user.");
      return;
    }

    setUploadingFor(userId);
    setError(null);
    try {
      const form = new FormData();
      form.append("image", f); // field name must be "image"
      const { data } = await axios.post(
        `${API_BASE}/api/users/${userId}/avatar`,
        form,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      // build absolute + cache-bust
      const newUrl = normalizeUploadResponse(data);

      // update only that user's imageUrl
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, imageUrl: newUrl } : u))
      );

      // clear local selection
      clearUserSelection(userId);
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Upload failed.");
    } finally {
      setUploadingFor(null);
    }
  };

  // ---- Users CRUD ----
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
        imageUrl: normalizeUserImage(data),
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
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
    const ok = window.confirm("Are you sure you want to delete this user?");
    if (!ok) return;
    setError(null);
    setDeletingId(userId);
    try {
      await api.delete(`/api/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      if (editingId === userId) {
        setEditingId(null);
        setEditName("");
      }
      // cleanup any pending preview for that user
      clearUserSelection(userId);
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
      {/* Uploader Card (optional top section) */}
      <div
        className="card"
        style={{
          marginBottom: 16,
          padding: 16,
          border: "1px solid #ddd",
          borderRadius: 12,
        }}
      >
        <h3 style={{ marginBottom: 12 }}>Create Post (Image Upload)</h3>
        <form onSubmit={handleCreatePost}>
          <div className="form-group" style={{ marginBottom: 8 }}>
            <label>Title</label>
            <input
              className="form-control"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              placeholder="Enter title"
            />
          </div>
          <div className="form-group" style={{ marginBottom: 8 }}>
            <label>Image</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>
      
          {/* Show only ONE: serverImageUrl else preview */}
          {serverImageUrl ? (
            <div style={{ marginTop: 10 }}>
              <p style={{ margin: "6px 0" }}>Uploaded (from server):</p>
              <img
                src={serverImageUrl}
                alt="From server"
                style={{
                  width: "100%",
                  maxHeight: 260,
                  objectFit: "contain",
                  border: "1px solid #eee",
                  borderRadius: 8,
                }}
              />
            </div>
          ) : preview ? (
            <div style={{ marginTop: 8 }}>
              <p style={{ margin: "6px 0" }}>Live preview (local):</p>
              <img
                src={preview}
                alt="Local preview"
                style={{
                  width: "100%",
                  maxHeight: 260,
                  objectFit: "contain",
                  border: "1px solid #eee",
                  borderRadius: 8,
                }}
              />
            </div>
          ) : null}

          
          <div className="form-actions" style={{ marginTop: 10 }}>
            <button
              type="submit"
              className="btn btn-success"
              disabled={isUploading}
            >
              {isUploading ? "Uploading..." : "Upload"}
            </button>
          </div>
        </form>
      </div>

      {/* Users */}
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

                      {/* current saved image (if any) */}
                      {u.imageUrl && (
                        <>
                          <img
                            src={u.imageUrl}
                            alt={`${u.name} image`}
                            style={{
                              width: "100%",
                              maxHeight: 180,
                              objectFit: "contain",
                              border: "1px solid #eee",
                              borderRadius: 8,
                              margin: "8px 0",
                            }}
                          />
                          {/* debug/open link (optional) */}
                          <a
                            href={u.imageUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{ fontSize: 12 }}
                          >
                            Open image
                          </a>
                        </>
                      )}

                      {/* per-user upload controls */}
                      <div style={{ marginTop: 8 }}>
                        <label style={{ display: "block", marginBottom: 6 }}>
                          Upload/Change Image for this user
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleUserFileChange(u.id, e)}
                        />

                        {/* Preview (until uploaded) */}
                        {userPreviews[u.id] && (
                          <div style={{ marginTop: 8 }}>
                            <p style={{ margin: "6px 0" }}>
                              Preview (not uploaded):
                            </p>
                            <img
                              src={userPreviews[u.id]}
                              alt="Preview"
                              style={{
                                width: "100%",
                                maxHeight: 160,
                                objectFit: "contain",
                                border: "1px solid #eee",
                                borderRadius: 8,
                              }}
                            />
                            <div
                              style={{
                                display: "flex",
                                gap: 8,
                                marginTop: 8,
                              }}
                            >
                              <button
                                type="button"
                                className="btn btn-success"
                                onClick={() => handleUploadUserImage(u.id)}
                                disabled={uploadingFor === u.id}
                              >
                                {uploadingFor === u.id
                                  ? "Uploading..."
                                  : "Upload Image"}
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => clearUserSelection(u.id)}
                              >
                                Clear
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div
                        className="btn-row"
                        style={{ display: "flex", gap: 8, marginTop: 10 }}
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
                  )}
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
