import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Select from 'react-select';
import { getUser, logout } from "../utils/auth";
import { api } from "../utils/api";
import Sidebar from "../components/Sidebar";
import Pagination from "../components/Pagination";

export default function Orders() {
  const navigate = useNavigate();
  const user = getUser();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtering states
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isWholesalerOnly, setIsWholesalerOnly] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    fetchUsers();
    fetchOrders();
  }, [isWholesalerOnly]);

  useEffect(() => {
    fetchOrders();
  }, [currentPage, selectedUser, startDate, endDate]);

  const fetchUsers = async () => {
    try {
      const params = {};
      if (isWholesalerOnly) {
        params.wholesaler = true;
      }

      const response = await api.get("/api/users", { params });
      const userOptions = response.data.users.map(user => ({
        value: user.id,
        label: `${user.name} (${user.phone || 'Telefon yo\'q'})`
      }));
      setUsers(userOptions);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  const fetchOrders = async (page = currentPage) => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page,
        limit: 10
      };

      if (selectedUser) {
        params.user_id = selectedUser.value;
      }

      if (isWholesalerOnly) {
        params.wholesaler_only = true;
      }

      if (startDate) {
        params.start_date = startDate;
      }

      if (endDate) {
        params.end_date = endDate;
      }

      const response = await api.get("/api/orders/admin/all", { params });

      setOrders(response.data.data.orders);
      setTotalPages(response.data.data.pagination.totalPages);
      setTotalItems(response.data.data.pagination.totalItems);
    } catch (err) {
      console.error("Error fetching orders:", err);
      setError("Buyurtmalarni yuklashda xatolik. Iltimos, qayta urinib ko'ring.");
    } finally {
      setLoading(false);
    }
  };

  const onLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  // Group orders by batch_id
  const groupedOrders = orders.reduce((acc, order) => {
    if (!acc[order.batch_id]) {
      acc[order.batch_id] = {
        batch_id: order.batch_id,
        user_name: order.user_name,
        created_at: order.created_at,
        orders: []
      };
    }
    acc[order.batch_id].orders.push(order);
    return acc;
  }, {});

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="container-fluid p-0">
        <div className="row g-0 min-vh-100">
          <aside className="col-12 col-md-3 col-lg-2 d-none d-md-block p-0">
            <Sidebar />
          </aside>
          <main className="col-12 col-md-9 col-lg-10 p-3 p-md-4">
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Yuklanmoqda...</span>
              </div>
              <p className="mt-2">Buyurtmalar yuklanmoqda...</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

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
        <button className="btn btn-outline-light" onClick={onLogout}>Chiqish</button>
      </div>

      {/* Mobile sidebar */}
      <div
        className="offcanvas offcanvas-start d-md-none w-100"
        tabIndex="-1"
        id="mobileSidebar"
        aria-labelledby="mobileSidebarLabel"
      >
        <div className="offcanvas-header bg-dark text-white">
          <h5 className="offcanvas-title" id="mobileSidebarLabel">Navigatsiya</h5>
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
          <div className="d-none d-md-flex align-items-center justify-content-between mb-3">
            <h2 className="m-0">Buyurtmalar boshqaruvi</h2>
            <button className="btn btn-outline-secondary" onClick={onLogout}>Chiqish</button>
          </div>

          {/* Filtering Section */}
          <div className="card mb-4">
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Foydalanuvchi qidiruvi</label>
                  <Select
                    value={selectedUser}
                    onChange={(selectedOption) => {
                      setSelectedUser(selectedOption);
                      setCurrentPage(1);
                    }}
                    options={users}
                    placeholder="Foydalanuvchi tanlang..."
                    isClearable
                    isSearchable
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label">Boshlanish sanasi</label>
                  <input
                    type="date"
                    className="form-control"
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label">Tugash sanasi</label>
                  <input
                    type="date"
                    className="form-control"
                    value={endDate}
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                </div>
                <div className="col-md-2">
                <label className="form-label text-white">.</label>                  
                <button
                    className="btn btn-outline-primary w-100 "
                    onClick={() => {
                      setSelectedUser(null);
                      setStartDate('');
                      setEndDate('');
                      setIsWholesalerOnly(false);
                      setCurrentPage(1);
                    }}
                  >
                    Tozalash
                  </button>
                </div>
                <div className="col-md-2">
                  <label className="form-label">Ulgurji savdogarlar</label>
                  <div className="form-check form-switch">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      id="wholesalerSwitch"
                      checked={isWholesalerOnly}
                      onChange={(e) => {
                        setIsWholesalerOnly(e.target.checked);
                        setSelectedUser(null);
                        setCurrentPage(1);
                      }}
                    />

                  </div>

                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
              <button
                type="button"
                className="btn btn-sm btn-outline-danger ms-2"
                onClick={fetchOrders}
              >
                Qayta urinish
              </button>
            </div>
          )}

          <div className="row">
            {Object.keys(groupedOrders).length === 0 ? (
              <div className="col-12">
                <div className="alert alert-info">Buyurtmalar topilmadi.</div>
              </div>
            ) : (
              Object.values(groupedOrders).map((batch) => (
                <div key={batch.batch_id} className="col-12 mb-4">
                  <div className="card shadow-sm">
                    <div className="card-header bg-dark text-white">
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          <h5 className="mb-1 text-secondary">Partiya: {batch.batch_id}</h5>
                          <b>Mijoz: {batch.user_name}</b>
                        </div>
                        <div className="text-end">
                          <small>Buyurtma sanasi: {formatDate(batch.created_at)}</small>
                        </div>
                      </div>
                    </div>
                    <div className="card-body">
                      {batch.orders.map((order) => {
                        const itemTotal = (parseFloat(order.price) * order.quantity).toFixed(2);
                        return (
                          <div key={order.id} className="row align-items-center mb-3 p-2 border-bottom">
                            <div className="col-auto">
                              <img
                                src={order.product_image ? `${api.defaults.baseURL}${order.product_image}` : '/placeholder-image.jpg'}
                                alt={order.product_name}
                                className="rounded"
                                style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                                onError={(e) => {
                                  e.target.src = '/placeholder-image.jpg';
                                }}
                              />
                            </div>
                            <div className="col">
                              <h6 className="mb-1">{order.product_name}</h6>
                              <div className="row">
                                <div className="col-4">
                                  <small className="text-muted">Miqdor: {order.quantity}</small>
                                </div>
                                <div className="col-4">
                                  <small className="text-muted">Narx: ${order.price}</small>
                                </div>
                                <div className="col-4">
                                  <small className="text-success fw-bold">Jami: ${itemTotal}</small>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      <div className="row">
                        <div className="col-12 text-end">
                          <div className="border-top pt-2">
                            <strong className="text-primary fs-5">
                              Buyurtma jami: ${batch.orders.reduce((sum, order) => sum + (parseFloat(order.price) * order.quantity), 0).toFixed(2)}
                            </strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center mt-4">
              <small className="text-muted">
                Jami: {totalItems} ta buyurtma partiyasi
              </small>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page) => setCurrentPage(page)}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}