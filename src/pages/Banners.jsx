import React, { useEffect, useRef, useState } from "react";
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import Sidebar from "../components/Sidebar";
import { toast } from "react-toastify";
import imageCompression from "browser-image-compression";
import { api, fetchBanners, createBanner as apiCreateBanner, updateBanner as apiUpdateBanner, deleteBanner as apiDeleteBanner, suggestBannerPriority } from "../utils/api";

export default function Banners() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [priority, setPriority] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const fileInputRef = useRef(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const { data } = await fetchBanners();
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to load banners");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const resetForm = async () => {
    setEditingId(null);
    setImagePreview("");
    setImageFile(null);
    try {
      const { data } = await suggestBannerPriority();
      setPriority(String(data?.next ?? ""));
    } catch {
      setPriority("");
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Validate 16:9, then resize to 400x225, then conditional compress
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
      // 16:9 aspect ratio check with tolerance
      const ratio = img.naturalWidth / img.naturalHeight;
      const target = 16 / 9;
      if (Math.abs(ratio - target) > 0.01) {
        setError("Banner image must have 16:9 aspect ratio. Upload ignored.");
        toast.warn("Banner must be 16:9 (e.g., 1600x900)");
        if (fileInputRef.current) fileInputRef.current.value = "";
        setImageFile(null);
        setImagePreview("");
        return;
      }

      // Resize to exactly 400x225
      const canvas = document.createElement("canvas");
      canvas.width = 400;
      canvas.height = 225;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, 400, 225);

      const resizedBlob = await new Promise((resolve, reject) => {
        canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Canvas toBlob failed")), "image/jpeg", 1.0);
      });
      const resizedFile = new File([resizedBlob], file.name?.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });

      // Conditional compression based on RESIZED size
      const KB = 1024;
      const MB = 1024 * KB;
      const size = resizedBlob.size || resizedFile.size;
      let finalFile = resizedFile;
      if (size > 3 * MB) {
        finalFile = await imageCompression(resizedFile, { initialQuality: 0.9, fileType: "image/jpeg", useWebWorker: true });
      } else if (size > 1 * MB) {
        finalFile = await imageCompression(resizedFile, { initialQuality: 0.8, fileType: "image/jpeg", useWebWorker: true });
      } else if (size > 500 * KB) {
        finalFile = await imageCompression(resizedFile, { initialQuality: 0.7, fileType: "image/jpeg", useWebWorker: true });
      } // else < 500KB: no compress

      setImageFile(finalFile);
      setImagePreview(URL.createObjectURL(finalFile));
    } catch (err) {
      setError("Failed to process image");
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    const priNum = Number(priority);
    if (!Number.isInteger(priNum) || priNum <= 0) {
      setError("Priority must be a positive integer");
      toast.warn("Priority must be a positive integer");
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        const form = new FormData();
        form.append("priority", String(priNum));
        if (imageFile) form.append("image", imageFile, imageFile.name || "banner.jpg");
        await apiUpdateBanner(editingId, form);
        toast.success("Banner updated");
      } else {
        if (!imageFile) {
          setError("Please choose a 16:9 image");
          toast.warn("Please choose a 16:9 image");
          return;
        }
        const form = new FormData();
        form.append("priority", String(priNum));
        form.append("image", imageFile, imageFile.name || "banner.jpg");
        await apiCreateBanner(form);
        toast.success("Banner created");
      }
      await load();
      const modalEl = document.getElementById("bannerModal");
      const closeBtn = modalEl?.querySelector(".btn-close");
      if (closeBtn) closeBtn.click();
      await resetForm();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to save banner");
      toast.error(err?.response?.data?.message || err.message || "Action failed");
    } finally {
      setSaving(false);
    }
  }

  function openEdit(item) {
    setEditingId(item.id);
    setPriority(String(item.priority ?? ""));
    setImagePreview(imageUrl(item.banner_image));
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function onDelete(id) {
    if (!window.confirm("Delete this banner?")) return;
    try {
      await apiDeleteBanner(id);
      toast.success("Banner deleted");
      await load();
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || "Delete failed");
    }
  }

  const imageUrl = (p) => {
    if (!p) return "";
    return `${api.defaults.baseURL}${p}`;
  };

  return (
    <div className="container-fluid p-0">
      {/* Mobile top bar */}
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
        <h5 className="m-0">Bannerlar</h5>
      </div>

      {/* Mobile offcanvas sidebar */}
      <div className="offcanvas offcanvas-start d-md-none w-100" tabIndex="-1" id="mobileSidebar" aria-labelledby="mobileSidebarLabel">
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
            <h2 className="m-0">Bannerlar</h2>
            <button className="btn btn-dark" data-bs-toggle="modal" data-bs-target="#bannerModal" onClick={resetForm}>
              + Banner qo'shish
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
                        <th>Ustuvorlik</th>
                        <th style={{ width: 160 }}>Harakatlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="text-center text-muted">Bannerlar mavjud emas</td>
                        </tr>
                      ) : (
                        items.map((b) => (
                          <tr key={b.id}>
                            <td>{b.id}</td>
                            <td>
                              <img src={imageUrl(b.banner_image)} alt={`Banner ${b.id}`} style={{ width: 120, height: 68, objectFit: 'cover', borderRadius: 6 }} />
                            </td>
                            <td>{b.priority}</td>
                            <td>
                              <div className="btn-group">
                                <button className="btn btn-outline-dark btn-sm" data-bs-toggle="modal" data-bs-target="#bannerModal" onClick={() => openEdit(b)}><FiEdit2 /></button>
                                <button className="btn btn-outline-danger btn-sm" onClick={() => onDelete(b.id)}><FiTrash2 /></button>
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

      {/* Add/Edit Banner Modal */}
      <div className="modal fade" id="bannerModal" tabIndex="-1" aria-labelledby="bannerLabel" aria-hidden="true">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="bannerLabel">{editingId ? 'Bannerni tahrirlash' : 'Yangi banner'}</h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <form onSubmit={onSubmit}>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Ustuvorlik</label>
                  <input className="form-control" value={priority} onChange={(e)=>setPriority(e.target.value)} placeholder="masalan, 1" />
                  <div className="form-text">Kichik raqam oldin ko'rsatiladi. Ustuvorlikni o'zgartirish boshqalarni avtomatik tartiblaydi.</div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Rasm (16:9, 400x225 o'lchamga moslanadi)</label>
                  <input ref={fileInputRef} className="form-control" type="file" accept="image/*" onChange={handleFileChange} />
                </div>
                {imagePreview ? (
                  <div className="text-center">
                    <img src={imagePreview} alt="preview" style={{ width: 400, height: 225, objectFit: 'cover', borderRadius: 8, border: '1px solid #ddd' }} />
                    <div className="form-text mt-2">Oldindan ko'rish (400x225)</div>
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
