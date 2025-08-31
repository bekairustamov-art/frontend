import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../utils/api";
import { setToken, setUser } from "../utils/auth";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/api/auth/admin-login", { username, password });
      setToken(data.token);
      setUser(data.user);
      navigate("/admin", { replace: true });
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || "Login failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container d-flex align-items-center justify-content-center" style={{ minHeight: "100vh" }}>
      <div className="row w-100">
        <div className="col-12 col-md-6 col-lg-4 mx-auto">
          <div className="card shadow-sm">
            <div className="card-body">
              <h3 className="card-title mb-3">Admin Login</h3>
              {error ? <div className="alert alert-danger">{error}</div> : null}
              <form onSubmit={onSubmit}>
                <div className="mb-3">
                  <label className="form-label">Login</label>
                  <input className="form-control" value={username} onChange={(e)=>setUsername(e.target.value)} placeholder="Enter username" autoComplete="username" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Parol</label>
                  <input className="form-control" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Enter password" autoComplete="current-password" />
                </div>
                <button disabled={loading} type="submit" className="btn btn-dark w-100">
                  {loading ? "Signing in..." : "Sign in"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
