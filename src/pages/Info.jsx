import React, { useState, useEffect } from "react";
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import Sidebar from "../components/Sidebar";
import { 
  fetchInfo, 
  upsertInfo, 
  addInfoPhone, 
  updateInfoPhone, 
  removeInfoPhone,
  addInfoMap,
  updateInfoMap,
  removeInfoMap
} from "../utils/api";

export default function Info() {
  const [phones, setPhones] = useState([]);
  const [maps, setMaps] = useState([]);
  const [socials, setSocials] = useState({ instagram: "", telegram: "" });
  const [description, setDescription] = useState("");
  
  const [newPhone, setNewPhone] = useState({ label: "", phone_number: "" });
  const [newMap, setNewMap] = useState({ location: "", google: "", yandex: "" });

  useEffect(() => {
    loadInfo();
  }, []);

  const loadInfo = async () => {
    try {
      const { data } = await fetchInfo();
      setPhones(data.phones || []);
      setMaps(data.maps || []);
      setSocials(data.socials || {});
      setDescription(data.description || "");
    } catch (error) {
      console.error("Failed to load info", error);
    }
  };

  const handleSaveData = async () => {
    try {
      await upsertInfo({ socials, description });
      alert("Ma'lumotlar muvaffaqiyatli saqlandi!");
    } catch (error) {
      console.error("Failed to save data", error);
    }
  };

  const handleAddPhone = async () => {
    try {
      await addInfoPhone(newPhone);
      setNewPhone({ label: "", phone_number: "" });
      loadInfo();
    } catch (error) {
      console.error("Failed to add phone", error);
    }
  };

  const handleUpdatePhone = async (id, phone) => {
    try {
      await updateInfoPhone(id, phone);
      loadInfo();
    } catch (error) {
      console.error("Failed to update phone", error);
    }
  };

  const handleDeletePhone = async (id) => {
    try {
      await removeInfoPhone(id);
      loadInfo();
    } catch (error) {
      console.error("Failed to delete phone", error);
    }
  };

  const handleAddMap = async () => {
    try {
      await addInfoMap(newMap);
      setNewMap({ location: "", google: "", yandex: "" });
      loadInfo();
    } catch (error) {
      console.error("Failed to add map", error);
    }
  };

  const handleUpdateMap = async (id, map) => {
    try {
      await updateInfoMap(id, map);
      loadInfo();
    } catch (error) {
      console.error("Failed to update map", error);
    }
  };

  const handleDeleteMap = async (id) => {
    try {
      await removeInfoMap(id);
      loadInfo();
    } catch (error) {
      console.error("Failed to delete map", error);
    }
  };

  return (
    <div className="container-fluid p-0">
      {/* Mobile top bar with menu button */}
      <div className="d-md-none d-flex align-items-center justify-content-between px-3 py-2 bg-light border-bottom">
        <button
          className="btn btn-outline-dark"
          type="button"
          data-bs-toggle="offcanvas"
          data-bs-target="#mobileSidebar"
          aria-controls="mobileSidebar"
        >
          <span className="navbar-toggler-icon" /> Menu
        </button>
        <h5 className="m-0 text-dark">Ma'lumotlar</h5>
      </div>

      {/* Mobile full-width offcanvas sidebar */}
      <div
        className="offcanvas offcanvas-start d-md-none w-100"
        tabIndex="-1"
        id="mobileSidebar"
        aria-labelledby="mobileSidebarLabel"
      >
        <div className="offcanvas-header bg-light">
          <h5 className="offcanvas-title text-dark" id="mobileSidebarLabel">Navigatsiya</h5>
          <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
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
        <main className="col-12 col-md-9 col-lg-10 p-3 p-md-4 bg-light">
          <div className="d-none d-md-flex align-items-center justify-content-between mb-3">
            <h2 className="m-0 text-dark">Ma'lumotlar boshqaruvi</h2>
          </div>

          {/* Phones Section */}
          <div className="card mb-4">
            <div className="card-body">
              <h2 className="card-title mb-3">Telefon raqamlar</h2>
              <div className="table-responsive">
                <table className="table table-light table-striped">
                  <thead className="table-dark">
                    <tr>
                      <th>Nomi</th>
                      <th>Telefon raqami</th>
                      <th>Harakatlar</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Nomi"
                          value={newPhone.label}
                          onChange={(e) => setNewPhone({...newPhone, label: e.target.value})}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Telefon raqami"
                          value={newPhone.phone_number}
                          onChange={(e) => setNewPhone({...newPhone, phone_number: e.target.value})}
                        />
                      </td>
                      <td>
                        <button 
                          className="btn btn-sm btn-outline-success"
                          onClick={handleAddPhone}
                        >
                          Qo'shish
                        </button>
                      </td>
                    </tr>
                    {phones.map((phone) => (
                      <tr key={phone.id}>
                        <td>
                          <input
                            type="text"
                            className="form-control"
                            value={phone.label}
                            onChange={(e) => {
                              const updated = phones.map(p => 
                                p.id === phone.id ? {...p, label: e.target.value} : p
                              );
                              setPhones(updated);
                            }}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            className="form-control"
                            value={phone.phone_number}
                            onChange={(e) => {
                              const updated = phones.map(p => 
                                p.id === phone.id ? {...p, phone_number: e.target.value} : p
                              );
                              setPhones(updated);
                            }}
                          />
                        </td>
                        <td>
                          <button 
                            className="btn btn-sm btn-outline-dark me-2"
                            onClick={() => handleUpdatePhone(phone.id, phone)}
                          >
                            <FiEdit2 />
                          </button>
                          <button 
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDeletePhone(phone.id)}
                          >
                            <FiTrash2 />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Maps Section */}
          <div className="card mb-4">
            <div className="card-body">
              <h2 className="card-title mb-3">Xaritalar</h2>
              <div className="table-responsive">
                <table className="table table-light table-striped">
                  <thead className="table-dark">
                    <tr>
                      <th>Manzil</th>
                      <th>Google Xarita</th>
                      <th>Yandex Xarita</th>
                      <th>Harakatlar</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Manzil"
                          value={newMap.location}
                          onChange={(e) => setNewMap({...newMap, location: e.target.value})}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Google Xarita"
                          value={newMap.google}
                          onChange={(e) => setNewMap({...newMap, google: e.target.value})}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Yandex Xarita"
                          value={newMap.yandex}
                          onChange={(e) => setNewMap({...newMap, yandex: e.target.value})}
                        />
                      </td>
                      <td>
                        <button 
                          className="btn btn-sm btn-outline-success"
                          onClick={handleAddMap}
                        >
                          Qo'shish
                        </button>
                      </td>
                    </tr>
                    {maps.map((map) => (
                      <tr key={map.id}>
                        <td>
                          <input
                            type="text"
                            className="form-control"
                            value={map.location}
                            onChange={(e) => {
                              const updated = maps.map(m => 
                                m.id === map.id ? {...m, location: e.target.value} : m
                              );
                              setMaps(updated);
                            }}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            className="form-control"
                            value={map.google}
                            onChange={(e) => {
                              const updated = maps.map(m => 
                                m.id === map.id ? {...m, google: e.target.value} : m
                              );
                              setMaps(updated);
                            }}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            className="form-control"
                            value={map.yandex}
                            onChange={(e) => {
                              const updated = maps.map(m => 
                                m.id === map.id ? {...m, yandex: e.target.value} : m
                              );
                              setMaps(updated);
                            }}
                          />
                        </td>
                        <td>
                          <button 
                            className="btn btn-sm btn-outline-dark me-2"
                            onClick={() => handleUpdateMap(map.id, map)}
                          >
                            <FiEdit2 />
                          </button>
                          <button 
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDeleteMap(map.id)}
                          >
                            <FiTrash2 />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Socials & Description Section */}
          <div className="card">
            <div className="card-body">
              <h2 className="card-title mb-3">Ijtimoiy tarmoqlar & Tavsif</h2>
              <div className="mb-3">
                <label className="form-label">Instagram</label>
                <input
                  type="text"
                  className="form-control"
                  value={socials.instagram || ""}
                  onChange={(e) => setSocials({...socials, instagram: e.target.value})}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Telegram</label>
                <input
                  type="text"
                  className="form-control"
                  value={socials.telegram || ""}
                  onChange={(e) => setSocials({...socials, telegram: e.target.value})}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Tavsif</label>
                <textarea
                  className="form-control"
                  rows="4"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                ></textarea>
              </div>
              <button 
                className="btn btn-outline-dark"
                onClick={handleSaveData}
              >
                Ma'lumotlarni saqlash
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}