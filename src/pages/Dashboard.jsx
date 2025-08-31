import React from "react";
import { useNavigate } from "react-router-dom";
import { getUser, logout } from "../utils/auth";
import Sidebar from "../components/Sidebar";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getUser();

  function onLogout() {
    logout();
    navigate("/admin/login", { replace: true });
  }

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
        <button className="btn btn-outline-light" onClick={onLogout}>Logout</button>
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
            <h2 className="m-0">Admin Dashboard</h2>
            <button className="btn btn-outline-secondary" onClick={onLogout}>Logout</button>
          </div>
          <div className="alert alert-info">Welcome, {user?.username || "admin"}.</div>
          <div className="card">
            <div className="card-body">
              <p className="mb-0">Your protected content goes here.</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
