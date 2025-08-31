import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FiUsers, FiList, FiGrid, FiShoppingBag, FiImage, FiInfo, FiLock, FiShoppingCart } from "react-icons/fi";

export default function Sidebar({ dismissOnClick = false }) {
  const location = useLocation();

  const items = [
    { to: "/admin/users", icon: <FiUsers />, label: "Users" },
    { to: "/admin/categories", icon: <FiList />, label: "Categories" },
    { to: "/admin/sub-categories", icon: <FiGrid />, label: "Sub-Categories" },
    { to: "/admin/products", icon: <FiShoppingBag />, label: "Products" },
    { to: "/admin/orders", icon: <FiShoppingCart />, label: "Orders" },
    { to: "/admin/banners", icon: <FiImage />, label: "Banners" },
    { to: "/admin/info", icon: <FiInfo />, label: "Info" },
    { to: "/admin/admin-update", icon: <FiLock />, label: "Admin Settings" },
  ];

  const isActive = (to) => location.pathname.startsWith(to);

  return (
    <div className="d-flex flex-column p-3 bg-dark text-white h-100">
      <h5 className="mb-4">Admin Panel</h5>
      <ul className="nav nav-pills flex-column mb-auto">
        {items.map(({ to, icon, label }) => (
          <li className="nav-item" key={to}>
            <Link
              to={to}
              className={
                "nav-link d-flex align-items-center gap-2 text-white " +
                (isActive(to) ? "active bg-secondary" : "")
              }
              {...(dismissOnClick ? { 'data-bs-dismiss': 'offcanvas' } : {})}
            >
              <span className="fs-5">{icon}</span>
              <span>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
