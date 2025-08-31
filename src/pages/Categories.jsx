import React, { useEffect, useRef, useState } from "react";
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import Sidebar from "../components/Sidebar";
import { api } from "../utils/api";
import { toast } from "react-toastify";
import imageCompression from "browser-image-compression";

export default function Categories() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Modal form state
  const [name, setName] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const fileInputRef = useRef(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/api/categories");
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setImagePreview("");
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  async function handleFileChange(e) {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    try {
      // Load image and resize to exactly 200x200 (stretched if not square)
      const loadImage = (f) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = reader.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(f);
      });

      const img = await loadImage(file);
      const canvas = document.createElement("canvas");
      canvas.width = 200;
      canvas.height = 200;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, 200, 200);

      const resizedBlob = await new Promise((resolve, reject) => {
        canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Canvas toBlob failed")), "image/jpeg", 1.0);
      });
      const resizedFile = new File([resizedBlob], file.name?.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });

      // Decide quality based on RESIZED size (post-200x200)
      const KB = 1024;
      const MB = 1024 * KB;
      const resizedSize = resizedBlob.size || resizedFile.size;
      let quality = 0.9;
      if (resizedSize > 8 * MB) quality = 0.99;
      else if (resizedSize > 3 * MB) quality = 0.96;
      else if (resizedSize > 1 * MB) quality = 0.95;
      else if (resizedSize > 500 * KB) quality = 0.9;
      else if (resizedSize > 200 * KB) quality = 0.65;
      else if (resizedSize > 100 * KB) quality = 0.5;
      else quality = 0.9;

      // Compress with browser-image-compression
      const compressed = await imageCompression(resizedFile, {
        initialQuality: quality,
        fileType: "image/jpeg",
        useWebWorker: true,
      });

      setImageFile(compressed);
      setImagePreview(URL.createObjectURL(compressed));
    } catch (err) {
      setError("Failed to process image");
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Category name is required");
      toast.warn("Category name is required");
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        const form = new FormData();
        form.append("category_name", name.trim());
        if (imageFile) form.append("image", imageFile, imageFile.name || "image.jpg");
        await api.put(`/api/categories/${editingId}`, form);
        toast.success("Category updated");
      } else {
        if (!imageFile) {
          setError("Please choose an image");
          toast.warn("Please choose an image");
          return;
        }
        const form = new FormData();
        form.append("category_name", name.trim());
        form.append("image", imageFile, imageFile.name || "image.jpg");
        await api.post("/api/categories", form);
        toast.success("Category created");
      }
      await load();
      const modalEl = document.getElementById("addCategoryModal");
      const closeBtn = modalEl?.querySelector(".btn-close");
      if (closeBtn) {
        closeBtn.click();
      }
      resetForm();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to create category");
      toast.error(err?.response?.data?.message || err.message || "Action failed");
    } finally {
      setSaving(false);
    }
  }

  function openEdit(c) {
    setEditingId(c.id);
    setName(c.category_name);
    setImagePreview(imageUrl(c.image_path));
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function onDelete(id) {
    if (!window.confirm("Delete this category?")) return;
    try {
      await api.delete(`/api/categories/${id}`);
      toast.success("Category deleted");
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Delete failed");
    }
  }

  const imageUrl = (p) => {
    if (!p) return "";
    // Ensure absolute URL using API baseURL
    return `${api.defaults.baseURL}${p}`;
  };

  return (
    <div className="container-fluid p-0">
      {/* Mobile top bar with menu button */}
      <div className="d-md-none d-flex align-items-center justify-content-between px-3 py-2 bg-dark text-white">
        <button
          className="btn btn-outline-light"
          type="button"
          data-bs-toggle="offcanvas"
          data-bs-target="#mobileSidebar"
          aria-controls="mobileSidebar"
        >
          <span className="navbar-toggler-icon" /> Menu
        </button>
        <h5 className="m-0">Kategoriyalar</h5>
      </div>

      {/* Mobile full-width offcanvas sidebar */}
      <div
        className="offcanvas offcanvas-start d-md-none w-100"
        tabIndex="-1"
        id="mobileSidebar"
        aria-labelledby="mobileSidebarLabel"
      >
        <div className="offcanvas-header bg-dark text-white">
          <h5 className="offcanvas-title" id="mobileSidebarLabel">Navigation</h5>
          <button type="button" className="btn-close btn-close-white" data-bs-dismiss="offcanvas" aria-label="Close"></button>
        </div>
        <div className="offcanvas-body p-0">
          <Sidebar dismissOnClick />
        </div>
      </div>

      {/* Desktop layout */}
      <div className="row g-0 min-vh-100">
        <aside className="col-12 col-md-3 col-lg-2 d-none d-md-block p-0">
          <Sidebar />
        </aside>
        <main className="col-12 col-md-9 col-lg-10 p-3 p-md-4">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h2 className="m-0">Kategoriyalar</h2>
            <button
              className="btn btn-dark"
              data-bs-toggle="modal"
              data-bs-target="#addCategoryModal"
              onClick={resetForm}
            >
              + Qo'shish
            </button>
          </div>

          {error ? <div className="alert alert-danger">{error}</div> : null}

          <div className="card">
            <div className="card-body">
              {loading ? (
                <div>Loading...</div>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Rasm</th>
                        <th>Nomi</th>
                        <th style={{width:160}}>Harakatlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="text-center text-muted">Kategoriyalar mavjud emas</td>
                        </tr>
                      ) : (
                        items.map((c) => (
                          <tr key={c.id}>
                            <td>{c.id}</td>
                            <td>
                              <img src={imageUrl(c.image_path)} alt={c.category_name} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6 }} />
                            </td>
                            <td>{c.category_name}</td>
                            <td>
                              <div className="btn-group">
                                <button className="btn btn-outline-dark btn-sm" data-bs-toggle="modal" data-bs-target="#addCategoryModal" onClick={() => openEdit(c)}><FiEdit2 /></button>
                                <button className="btn btn-outline-danger btn-sm" onClick={() => onDelete(c.id)}><FiTrash2 /></button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Add Category Modal */}
      <div className="modal fade" id="addCategoryModal" tabIndex="-1" aria-labelledby="addCategoryLabel" aria-hidden="true">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="addCategoryLabel">{editingId ? 'Kategoriyani tahrirlash' : 'Yangi kategoriya'}</h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <form onSubmit={onSubmit}>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Nomi</label>
                  <input className="form-control" value={name} onChange={(e)=>setName(e.target.value)} placeholder="Kategoriya nomi" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Rasm (kvadrat, 200x200 o'lchamga moslanadi)</label>
                  <input ref={fileInputRef} className="form-control" type="file" accept="image/*" onChange={handleFileChange} />
                </div>
                {imagePreview ? (
                  <div className="text-center">
                    <img src={imagePreview} alt="preview" style={{ width: 200, height: 200, objectFit: 'cover', borderRadius: 8, border: '1px solid #ddd' }} />
                    <div className="form-text mt-2">Oldindan ko'rish (200x200)</div>
                  </div>
                ) : null}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline-secondary" data-bs-dismiss="modal">Bekor qilish</button>
                <button type="submit" className="btn btn-dark" disabled={saving}>{saving ? 'Saqlanmoqda...' : (editingId ? 'Yangilash' : 'Yaratish')}</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
