import React, { useState, useEffect, useCallback, useRef } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { api } from '../utils/api';
import { FiEdit, FiTrash2, FiPlus, FiSearch, FiFilter } from 'react-icons/fi';
import Sidebar from '../components/Sidebar';
import Pagination from '../components/Pagination';

export default function User() {
  // Debounce utility function
  const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    phone: '',
    password: '',
    is_wholesaler: true
  });
  const [saving, setSaving] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState({
    id: null,
    name: '',
    phone: '',
    password: '',
    is_wholesaler: true
  });

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [filterWholesaler, setFilterWholesaler] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    limit: 10
  });

  // Ref to maintain search input focus
  const searchInputRef = useRef(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  // Maintain focus on search input during async operations
  useEffect(() => {
    if (searchInputRef.current && document.activeElement !== searchInputRef.current) {
      // Only focus if input is not already focused (to avoid cursor jumping)
      const shouldFocus = inputValue !== '' && !loading;
      if (shouldFocus) {
        searchInputRef.current.focus();
      }
    }
  }, [inputValue, loading]);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce((value) => {
      setSearchTerm(value); // Update search term when debounced search triggers
      setCurrentPage(1);
      fetchUsers(1, value, filterWholesaler);
    }, 500),
    [filterWholesaler]
  );

  const fetchUsers = async (page = 1, search = '', wholesaler = false) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(search && { search }),
        ...(wholesaler && { wholesaler: 'true' })
      });

      const response = await api.get(`/api/users?${params}`);
      setUsers(response.data.users);
      setPagination(response.data.pagination);
      setError(null);
    } catch (err) {
      setError('Failed to fetch users');
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (userId) => {
    setSelectedUserId(userId);
    setShowDeleteDialog(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedUserId) return;
    
    try {
      await api.delete(`/api/users/${selectedUserId}`);
      toast.success('User deleted successfully');
      fetchUsers();
    } catch (err) {
      toast.error('Failed to delete user');
    } finally {
      setShowDeleteDialog(false);
      setSelectedUserId(null);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteDialog(false);
    setSelectedUserId(null);
  };

  const handleAddUserClick = () => {
    setNewUser({
      name: '',
      phone: '',
      password: '',
      is_wholesaler: true
    });
    setShowAddModal(true);
  };

  const handleAddUserCancel = () => {
    setShowAddModal(false);
    setNewUser({
      name: '',
      phone: '',
      password: '',
      is_wholesaler: true
    });
  };

  const handleAddUserSubmit = async (e) => {
    e.preventDefault();
    
    if (!newUser.name.trim() || !newUser.phone.trim() || !newUser.password.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setSaving(true);
      const response = await api.post('/api/users', newUser);
      toast.success('User created successfully');
      fetchUsers();
      setShowAddModal(false);
      setNewUser({
        name: '',
        phone: '',
        password: '',
        is_wholesaler: true
      });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create user');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleWholesaler = async (userId) => {
    try {
      await api.patch(`/api/users/${userId}/wholesaler`);
      toast.success('Wholesaler status updated');
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update wholesaler status');
    }
  };

  const handleEditClick = (user) => {
    setEditingUser({
      id: user.id,
      name: user.name,
      phone: user.phone,
      password: '',
      is_wholesaler: user.is_wholesaler
    });
    setShowEditModal(true);
  };

  const handleEditUserCancel = () => {
    setShowEditModal(false);
    setEditingUser({
      id: null,
      name: '',
      phone: '',
      password: '',
      is_wholesaler: true
    });
  };

  const handleEditUserSubmit = async (e) => {
    e.preventDefault();
    
    if (!editingUser.name.trim() || !editingUser.phone.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setSaving(true);
      const updateData = {
        name: editingUser.name,
        phone: editingUser.phone,
        is_wholesaler: editingUser.is_wholesaler
      };
      
      if (editingUser.password.trim()) {
        updateData.password = editingUser.password;
      }

      const response = await api.put(`/api/users/${editingUser.id}`, updateData);
      toast.success('User updated successfully');
      fetchUsers();
      setShowEditModal(false);
      setEditingUser({
        id: null,
        name: '',
        phone: '',
        password: '',
        is_wholesaler: true
      });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  const handleEditInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditingUser(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewUser(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setInputValue(value); // Update input immediately

    // Prevent focus loss by not triggering search on every keystroke
    debouncedSearch(value); // Debounce the actual search
  };

  const handleFilterWholesaler = () => {
    const newFilter = !filterWholesaler;
    setFilterWholesaler(newFilter);
    setCurrentPage(1); // Reset to first page when filtering
    fetchUsers(1, searchTerm, newFilter);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchUsers(page, searchTerm, filterWholesaler);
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
        <h5 className="m-0">Foydalanuvchilar boshqaruvi</h5>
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
          {loading ? (
            <div className="text-center p-4">Loading...</div>
          ) : error ? (
            <div className="alert alert-danger">{error}</div>
          ) : (
            <>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Foydalanuvchilar boshqaruvi</h2>
                <button
                  className="btn btn-outline-dark d-flex align-items-center gap-2"
                  onClick={handleAddUserClick}
                >
                  <FiPlus />
                  Qo'shish
                </button>
              </div>

              {/* Search and Filter Controls */}
              <div className="row mb-3">
                <div className="col-md-6">
                  <div className="input-group">
                    <span className="input-group-text">
                      <FiSearch />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Ism yoki telefon raqam bo'yicha qidirish..."
                      value={inputValue}
                      onChange={handleSearch}
                      ref={searchInputRef}
                      autoFocus
                    />
                  </div>
                </div>
                <div className="col-md-6 d-flex justify-content-end">
                  <button
                    className={`btn d-flex align-items-center gap-2 ${filterWholesaler ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={handleFilterWholesaler}
                  >
                    <FiFilter />
                    {filterWholesaler ? 'Barcha' : 'Ulgurchi'}
                  </button>
                </div>
              </div>

              <div className="card">
                <div className="card-body">
                  <div className="table-responsive">
                    <table className="table table-striped table-bordered table-hover">
                      <thead className="table-dark">
                        <tr>
                          <th>ID</th>
                          <th>Ism</th>
                          <th>Telefon</th>
                          <th>Ulgurchi</th>
                          <th>Harakatlar</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map(user => (
                          <tr key={user.id}>
                            <td>{user.id}</td>
                            <td>{user.name}</td>
                            <td>{user.phone}</td>
                            <td>
                              <button
                                className={`btn btn-sm ${user.is_wholesaler ? 'btn-success' : 'btn-secondary'}`}
                                onClick={() => {
                                  handleToggleWholesaler(user.id);
                                  toast.info(`Ulgurchi maqomi ${!user.is_wholesaler ? 'Yes' : 'No'}`);
                                }}
                              >
                                {user.is_wholesaler ? 'Yes' : 'No'}
                              </button>
                            </td>
                            <td>
                              <div className="btn-group">
                                <button
                                  className="btn btn-outline-dark btn-sm me-2 d-flex align-items-center gap-1"
                                  onClick={() => handleEditClick(user)}
                                  title="Edit User"
                                >
                                  <FiEdit />
                                </button>
                                <button
                                  className="btn btn-danger btn-sm d-flex align-items-center gap-1"
                                  onClick={() => handleDeleteClick(user.id)}
                                  title="Delete User"
                                >
                                  <FiTrash2 />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Pagination */}
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={handlePageChange}
              />

              <div className={`modal ${showDeleteDialog ? 'd-block' : 'd-none'}`} tabIndex="-1" role="dialog">
                <div className="modal-dialog" role="document">
                  <div className="modal-content">
                    <div className="modal-header">
                      <h5 className="modal-title">Foydalanuvchini o'chirish</h5>
                      <button type="button" className="btn-close" onClick={handleDeleteCancel}></button>
                    </div>
                    <div className="modal-body">
                      <p>Haqiqatan ham bu foydalanuvchini o'chirmoqchimisiz?</p>
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-secondary" onClick={handleDeleteCancel}>Bekor qilish</button>
                      <button type="button" className="btn btn-danger" onClick={handleDeleteConfirm}>O'chirish</button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Add User Modal */}
              <div className={`modal ${showAddModal ? 'd-block' : 'd-none'}`} tabIndex="-1" role="dialog">
                <div className="modal-dialog" role="document">
                  <div className="modal-content">
                    <div className="modal-header">
                      <h5 className="modal-title">Yangi foydalanuvchi</h5>
                      <button type="button" className="btn-close" onClick={handleAddUserCancel}></button>
                    </div>
                    <form onSubmit={handleAddUserSubmit}>
                      <div className="modal-body">
                        <div className="mb-3">
                          <label htmlFor="name" className="form-label">Ism *</label>
                          <input
                            type="text"
                            className="form-control"
                            id="name"
                            name="name"
                            value={newUser.name}
                            onChange={handleInputChange}
                            required
                            placeholder="Foydalanuvchi nomi"
                          />
                        </div>
                        <div className="mb-3">
                          <label htmlFor="phone" className="form-label">Telefon *</label>
                          <input
                            type="tel"
                            className="form-control"
                            id="phone"
                            name="phone"
                            value={newUser.phone}
                            onChange={handleInputChange}
                            required
                            placeholder="Telefon raqam"
                          />
                        </div>
                        <div className="mb-3">
                          <label htmlFor="password" className="form-label">Parol *</label>
                          <input
                            type="password"
                            className="form-control"
                            id="password"
                            name="password"
                            value={newUser.password}
                            onChange={handleInputChange}
                            required
                            placeholder="Parol"
                          />
                        </div>
                        <div className="mb-3">
                          <div className="form-check">
                            <input
                              type="checkbox"
                              className="form-check-input"
                              id="is_wholesaler"
                              name="is_wholesaler"
                              checked={newUser.is_wholesaler}
                              onChange={handleInputChange}
                            />
                            <label className="form-check-label" htmlFor="is_wholesaler">
                              Ulgurchimi?
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={handleAddUserCancel} disabled={saving}>
                          Bekor qilish
                        </button>
                        <button type="submit" className="btn btn-outline-dark" disabled={saving}>
                          {saving ? 'Yaratilmoqda...' : 'Foydalanuvchi yaratish'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>

              {/* Edit User Modal */}
              <div className={`modal ${showEditModal ? 'd-block' : 'd-none'}`} tabIndex="-1" role="dialog">
                <div className="modal-dialog" role="document">
                  <div className="modal-content">
                    <div className="modal-header">
                      <h5 className="modal-title">Foydalanuvchini tahrirlash</h5>
                      <button type="button" className="btn-close" onClick={handleEditUserCancel}></button>
                    </div>
                    <form onSubmit={handleEditUserSubmit}>
                      <div className="modal-body">
                        <div className="mb-3">
                          <label htmlFor="edit-name" className="form-label">Ism *</label>
                          <input
                            type="text"
                            className="form-control"
                            id="edit-name"
                            name="name"
                            value={editingUser.name}
                            onChange={handleEditInputChange}
                            required
                            placeholder="Foydalanuvchi nomi"
                          />
                        </div>
                        <div className="mb-3">
                          <label htmlFor="edit-phone" className="form-label">Telefon *</label>
                          <input
                            type="tel"
                            className="form-control"
                            id="edit-phone"
                            name="phone"
                            value={editingUser.phone}
                            onChange={handleEditInputChange}
                            required
                            placeholder="Telefon raqam"
                          />
                        </div>
                        <div className="mb-3">
                          <label htmlFor="edit-password" className="form-label">Parol (hozirgi parolni saqlab qolish uchun bo'sh qoldiring)</label>
                          <input
                            type="password"
                            className="form-control"
                            id="edit-password"
                            name="password"
                            value={editingUser.password}
                            onChange={handleEditInputChange}
                            placeholder="Yangi parol (ixtiyoriy)"
                          />
                        </div>
                        <div className="mb-3">
                          <div className="form-check">
                            <input
                              type="checkbox"
                              className="form-check-input"
                              id="edit-is_wholesaler"
                              name="is_wholesaler"
                              checked={editingUser.is_wholesaler}
                              onChange={handleEditInputChange}
                            />
                            <label className="form-check-label" htmlFor="edit-is_wholesaler">
                              Ulgurchimi?
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={handleEditUserCancel} disabled={saving}>
                          Bekor qilish
                        </button>
                        <button type="submit" className="btn btn-outline-dark" disabled={saving}>
                          {saving ? 'Yangilanmoqda...' : 'Foydalanuvchini yangilash'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </>
          )}
          <ToastContainer position="top-right"/>
        </main>
      </div>
    </div>
  );
}