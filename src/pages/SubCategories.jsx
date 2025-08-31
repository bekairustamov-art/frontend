import React, { useEffect, useRef, useState } from "react";
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import Sidebar from "../components/Sidebar";
import Pagination from "../components/Pagination";
import Select from 'react-select';
import { api } from "../utils/api";
import { toast } from "react-toastify";

export default function SubCategories() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Filter and search states
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchName, setSearchName] = useState("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10); // Fixed for now, can make configurable
  const [total, setTotal] = useState(0);

  // Form state
  const [editingId, setEditingId] = useState(null);
  const [categoryId, setCategoryId] = useState("");
  const [name, setName] = useState("");

  const modalCloseBtnRef = useRef(null);

  function resetForm() {
    setEditingId(null);
    setCategoryId("");
    setName("");
    setError("");
  }

  async function load(page = currentPage, category = selectedCategory, name = searchName) {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (category) params.append('category_id', category.value);
      if (name.trim()) params.append('name', name.trim());
      params.append('page', page);
      params.append('limit', pageSize);

      const [subRes, catRes] = await Promise.all([
        api.get(`/api/sub-categories?${params.toString()}`),
        api.get("/api/categories"),
      ]);
      setItems(Array.isArray(subRes.data.items) ? subRes.data.items : []);
      setCategories(Array.isArray(catRes.data.items) ? catRes.data.items : []);
      setTotal(subRes.data.total || 0);
      setCurrentPage(page);
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Failed to load data";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const handleCategoryChange = (selected) => {
    setSelectedCategory(selected);
    setCurrentPage(1);
    load(1, selected, searchName);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchName(val);
    setCurrentPage(1);
    load(1, selectedCategory, val);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    load(page, selectedCategory, searchName);
  };

  function openAdd() {
    resetForm();
  }

  function openEdit(item) {
    setEditingId(item.id);
    setCategoryId(String(item.category_id));
    setName(item.name);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");

    const cid = Number(categoryId);
    if (!Number.isInteger(cid)) {
      const msg = "Please select a category";
      setError(msg);
      toast.warn(msg);
      return;
    }
    if (!name.trim()) {
      const msg = "Name is required";
      setError(msg);
      toast.warn(msg);
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/api/sub-categories/${editingId}`, { category_id: cid, name: name.trim() });
        toast.success("Sub-Category updated");
      } else {
        await api.post(`/api/sub-categories`, { category_id: cid, name: name.trim() });
        toast.success("Sub-Category created");
      }
      await load(currentPage, selectedCategory, searchName);
      // Close modal
      modalCloseBtnRef.current?.click();
      resetForm();
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Save failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(id) {
    if (!window.confirm("Delete this sub-category?")) return;
    try {
      await api.delete(`/api/sub-categories/${id}`);
      toast.success("Deleted");
      await load(currentPage, selectedCategory, searchName);
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Delete failed";
      toast.error(msg);
    }
  }

  const categoryName = (cid) => {
    const c = categories.find((x) => x.id === cid);
    return c ? c.category_name : cid;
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
        <h5 className="m-0">SUb kategoriyalar</h5>
      </div>

      {/* Mobile sidebar */}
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
            <h2 className="m-0">Sub kategoriyalar</h2>
            <button className="btn btn-dark" data-bs-toggle="modal" data-bs-target="#subCategoryModal" onClick={openAdd}>
              + Sub kategoriya qo'shish
            </button>
          </div>

          {error ? <div className="alert alert-danger">{error}</div> : null}

          <div className="mb-3">
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label">Kategoriya bo'yicha filtrlash</label>
                <Select
                  value={selectedCategory}
                  onChange={handleCategoryChange}
                  options={categories.map(c => ({ value: c.id, label: c.category_name }))}
                  isClearable
                  placeholder="Barcha kategoriyalar"
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Nomi bo'yicha qidirish</label>
                <input
                  type="text"
                  className="form-control"
                  value={searchName}
                  onChange={handleSearchChange}
                  placeholder="Sub kategoriya nomi"
                />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-body">
              {loading ? (
                <div>Loading...</div>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle">
                    <thead>
                      <tr>
                        <th style={{width:80}}>ID</th>
                        <th>Kategoriya</th>
                        <th>Nomi</th>
                        <th style={{width:160}}>Harakatlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="text-center text-muted">Sub kategoriyalar mavjud emas</td>
                        </tr>
                      ) : (
                        items.map((it) => (
                          <tr key={it.id}>
                            <td>{it.id}</td>
                            <td>{it.category_name || categoryName(it.category_id)}</td>
                            <td>{it.name}</td>
                            <td>
                              <div className="btn-group">
                                <button className="btn btn-outline-dark btn-sm" data-bs-toggle="modal" data-bs-target="#subCategoryModal" onClick={() => openEdit(it)}>
                                  <FiEdit2 />
                                </button>
                                <button className="btn btn-outline-danger btn-sm" onClick={() => onDelete(it.id)}>
                                  <FiTrash2 />
                                </button>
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

          <Pagination
            currentPage={currentPage}
            totalPages={Math.ceil(total / pageSize)}
            onPageChange={handlePageChange}
          />
        </main>
      </div>

      {/* Add/Edit Modal */}
      <div className="modal fade" id="subCategoryModal" tabIndex="-1" aria-labelledby="subCategoryLabel" aria-hidden="true">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="subCategoryLabel">{editingId ? "Sub kategoriyani tahrirlash" : "Yangi Sub kategoriya"}</h5>
              <button ref={modalCloseBtnRef} type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <form onSubmit={onSubmit}>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Kategoriya</label>
                  <select className="form-select" value={categoryId} onChange={(e)=>setCategoryId(e.target.value)}>
                    <option value="">Kategoriyani tanlang</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.category_name}</option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Nomi</label>
                  <input className="form-control" value={name} onChange={(e)=>setName(e.target.value)} placeholder="Sub kategoriya nomi" />
                </div>
                {error ? <div className="alert alert-danger mb-0">{error}</div> : null}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline-secondary" data-bs-dismiss="modal">Bekor qilish</button>
                <button type="submit" className="btn btn-dark" disabled={saving}>{saving ? "Saqlanmoqda..." : (editingId ? "Yangilash" : "Yaratish")}</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
