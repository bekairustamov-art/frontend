import "bootstrap/dist/css/bootstrap.min.css";
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AdminLogin from "./pages/AdminLogin";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Categories from "./pages/Categories";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import SubCategories from "./pages/SubCategories";
import Banners from "./pages/Banners";
import Info from "./pages/Info";
import Product from "./pages/Product";
import User from "./pages/User";
import AdminUpdate from "./pages/AdminUpdate";
import Orders from "./pages/Orders";

export default function App() {
  return (
    <BrowserRouter>
      <ToastContainer position="top-right" autoClose={3000} newestOnTop theme="dark" />
      <Routes>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route element={<ProtectedRoute />}> 
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/admin/categories" element={<Categories />} />
          <Route path="/admin/sub-categories" element={<SubCategories />} />
          <Route path="/admin/products" element={<Product />} />
          <Route path="/admin/banners" element={<Banners />} />
          <Route path="/admin/info" element={<Info />} />
          <Route path="/admin/users" element={<User />} />
          <Route path="/admin/orders" element={<Orders />} />
          <Route path="/admin/admin-update" element={<AdminUpdate />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
