import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';
import Sidebar from "../components/Sidebar";
import { getUser, logout } from "../utils/auth";
import { updateAdminCredentials } from "../utils/api";
import { api } from "../utils/api";

export default function AdminUpdate() {
  const navigate = useNavigate();
  const user = getUser();
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [permissions, setPermissions] = useState({
    is_register: true,
    is_usual_order: true,
    is_wholesaler_order: true
  });
  const [loading, setLoading] = useState(false);

  // Fetch permissions on component mount
  useEffect(() => {
    fetchPermissions();
  }, []);

  const fetchPermissions = async () => {
    try {
      const response = await api.get('/api/permission');
      const data = response.data;
      setPermissions({
        is_register: !!data.is_register,
        is_usual_order: !!data.is_usual_order,
        is_wholesaler_order: !!data.is_wholesaler_order
      });
    } catch (error) {
      toast.error("Ruxsatlarni yuklashda xato");
      console.error('Error fetching permissions:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePermissionChange = (e) => {
    const { name, checked } = e.target;
    setPermissions({ ...permissions, [name]: checked });
  };

  const handlePermissionSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.put('/api/permission', permissions);

      if (response.status >= 200 && response.status < 300) {
        toast.success("Ruxsatlar muvaffaqiyatli yangilandi");
      } else {
        throw new Error('Failed to update permissions');
      }
    } catch (error) {
      toast.error("Ruxsatlarni yangilashda xato");
      console.error('Error updating permissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateAdminCredentials(formData);
      toast.success("Admin ma'lumotlari muvaffaqiyatli yangilandi");
      setFormData({ username: '', password: '' });
    } catch (error) {
      toast.error("Admin ma'lumotlarini yangilashda xato");
    }
  };

  const onLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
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
        <button className="btn btn-outline-light" onClick={onLogout}>Chiqish</button>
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

      {/* Desktop layout with left sidebar */}
      <div className="row g-0 min-vh-100">
        <aside className="col-12 col-md-3 col-lg-2 d-none d-md-block p-0">
          <Sidebar />
        </aside>
        <main className="col-12 col-md-9 col-lg-10 p-3 p-md-4">
          <div className="d-none d-md-flex align-items-center justify-content-between mb-3">
            <h2 className="m-0">Admin sozlamalari</h2>
            <button className="btn btn-outline-secondary" onClick={onLogout}>Chiqish</button>
          </div>
          <div className="card">
            <div className="card-header">
              <h5>Admin ma'lumotlarini yangilash</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="username" className="form-label">Foydalanuvchi nomi</label>
                  <input
                    type="text"
                    className="form-control"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="password" className="form-label">Parol</label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary">Ma'lumotlarni yangilash</button>
              </form>
            </div>
          </div>

          {/* Permissions Management */}
          <div className="card mt-4">
            <div className="card-header">
              <h5>Tizim ruxsatlari</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handlePermissionSubmit}>
                <div className="row">
                  <div className="col-12 col-md-4 mb-3">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="is_register"
                        name="is_register"
                        checked={permissions.is_register}
                        onChange={handlePermissionChange}
                      />
                      <label className="form-check-label" htmlFor="is_register">
                        Ro'yxatdan o'tish
                      </label>
                    </div>
                  </div>
                  <div className="col-12 col-md-4 mb-3">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="is_usual_order"
                        name="is_usual_order"
                        checked={permissions.is_usual_order}
                        onChange={handlePermissionChange}
                      />
                      <label className="form-check-label" htmlFor="is_usual_order">
                        Oddiy buyurtmalar
                      </label>
                    </div>
                  </div>
                  <div className="col-12 col-md-4 mb-3">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="is_wholesaler_order"
                        name="is_wholesaler_order"
                        checked={permissions.is_wholesaler_order}
                        onChange={handlePermissionChange}
                      />
                      <label className="form-check-label" htmlFor="is_wholesaler_order">
                        Ulgurji buyurtmalar
                      </label>
                    </div>
                  </div>
                </div>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  disabled={loading}
                >
                  {loading ? 'Saqlanmoqda...' : 'Ruxsatlarni saqlash'}
                </button>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}