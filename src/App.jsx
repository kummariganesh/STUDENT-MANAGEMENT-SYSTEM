import { useEffect, useMemo, useState } from "react";
import "./App.css";
import { api } from "./lib/api";
import { authStorage } from "./lib/authStorage";

function App() {
  const [token, setToken] = useState(() => authStorage.getToken());
  const [user, setUser] = useState(() => authStorage.getUser());
  const [view, setView] = useState(token ? "students" : "login");

  const client = useMemo(() => api({ token }), [token]);

  function onLogout() {
    authStorage.clear();
    setToken(null);
    setUser(null);
    setView("login");
  }

  function onAuthSuccess(nextToken, nextUser) {
    authStorage.set(nextToken, nextUser);
    setToken(nextToken);
    setUser(nextUser);
    setView("students");
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand__title">Student Management</div>
          <div className="brand__subtitle">Simple secure MERN demo</div>
        </div>
        <div className="topbar__right">
          {user ? (
            <>
              <div className="userchip">
                <div className="userchip__name">{user.name}</div>
                <div className="userchip__meta">
                  {user.role} · {user.email}
                </div>
              </div>
              <button className="btn btn--ghost" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <div className="tabs">
              <button
                className={`tab ${view === "login" ? "tab--active" : ""}`}
                onClick={() => setView("login")}
              >
                Login
              </button>
              <button
                className={`tab ${view === "register" ? "tab--active" : ""}`}
                onClick={() => setView("register")}
              >
                Register
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="main">
        {!token ? (
          <div className="card">
            {view === "register" ? (
              <RegisterForm client={client} onSuccess={() => setView("login")} />
            ) : (
              <LoginForm client={client} onSuccess={onAuthSuccess} />
            )}
          </div>
        ) : (
          <StudentsPage client={client} />
        )}
      </main>

      <footer className="footer">
        Backend: <code>{import.meta.env.VITE_API_URL || "http://localhost:5000/api"}</code>
      </footer>
    </div>
  );
}

function LoginForm({ client, onSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await client.login({ email, password });
      onSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h2>Login</h2>
      <p className="muted">Use the account you registered.</p>
      <form onSubmit={submit} className="form">
        <label className="field">
          <div className="field__label">Email</div>
          <input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" />
        </label>
        <label className="field">
          <div className="field__label">Password</div>
          <input value={password} onChange={(e) => setPassword(e.target.value)} required type="password" />
        </label>
        {error ? <div className="alert alert--error">{error}</div> : null}
        <button className="btn" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </>
  );
}

function RegisterForm({ client, onSuccess }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("staff");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setOk("");
    setLoading(true);
    try {
      await client.register({ name, email, password, role });
      setOk("Registered. Now login.");
      onSuccess?.();
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h2>Register</h2>
      <p className="muted">For demo simplicity, registration is enabled.</p>
      <form onSubmit={submit} className="form">
        <label className="field">
          <div className="field__label">Name</div>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="field">
          <div className="field__label">Email</div>
          <input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" />
        </label>
        <label className="field">
          <div className="field__label">Password</div>
          <input value={password} onChange={(e) => setPassword(e.target.value)} required type="password" />
        </label>
        <label className="field">
          <div className="field__label">Role</div>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="staff">staff</option>
            <option value="admin">admin</option>
          </select>
        </label>
        {error ? <div className="alert alert--error">{error}</div> : null}
        {ok ? <div className="alert alert--ok">{ok}</div> : null}
        <button className="btn" disabled={loading}>
          {loading ? "Creating..." : "Create account"}
        </button>
      </form>
    </>
  );
}

function StudentsPage({ client }) {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    studentId: "",
    fullName: "",
    email: "",
    phone: "",
    department: "",
    year: "",
  });

  async function load() {
    setError("");
    setLoading(true);
    try {
      const data = await client.listStudents({ q });
      setItems(data);
    } catch (err) {
      setError(err.message || "Failed to load students");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createStudent(e) {
    e.preventDefault();
    setError("");
    try {
      const created = await client.createStudent({
        ...form,
        year: form.year ? Number(form.year) : undefined,
      });
      setItems((prev) => [created, ...prev]);
      setForm({ studentId: "", fullName: "", email: "", phone: "", department: "", year: "" });
    } catch (err) {
      setError(err.message || "Failed to create student");
    }
  }

  async function removeStudent(id) {
    if (!confirm("Delete this student?")) return;
    setError("");
    try {
      await client.deleteStudent(id);
      setItems((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      setError(err.message || "Failed to delete");
    }
  }

  return (
    <div className="grid">
      <section className="card">
        <div className="row row--between row--center">
          <div>
            <h2>Students</h2>
            <p className="muted">Create, search, update, delete.</p>
          </div>
          <button className="btn btn--ghost" onClick={load} disabled={loading}>
            Refresh
          </button>
        </div>

        <div className="row row--gap">
          <input
            className="grow"
            placeholder="Search by name / studentId / email..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button className="btn" onClick={load} disabled={loading}>
            Search
          </button>
        </div>

        {error ? <div className="alert alert--error">{error}</div> : null}
        {loading ? <div className="muted">Loading...</div> : null}

        <div className="table">
          <div className="table__head">
            <div>ID</div>
            <div>Name</div>
            <div>Email</div>
            <div>Dept</div>
            <div>Year</div>
            <div>Actions</div>
          </div>
          {items.map((s) => (
            <StudentRow key={s._id} s={s} client={client} onDelete={() => removeStudent(s._id)} onUpdated={(next) => {
              setItems((prev) => prev.map((p) => (p._id === next._id ? next : p)));
            }} />
          ))}
          {!loading && items.length === 0 ? <div className="muted">No students found.</div> : null}
        </div>
      </section>

      <section className="card">
        <h2>Add Student</h2>
        <form onSubmit={createStudent} className="form">
          <div className="two">
            <label className="field">
              <div className="field__label">Student ID</div>
              <input value={form.studentId} onChange={(e) => setForm((p) => ({ ...p, studentId: e.target.value }))} required />
            </label>
            <label className="field">
              <div className="field__label">Full name</div>
              <input value={form.fullName} onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))} required />
            </label>
          </div>
          <div className="two">
            <label className="field">
              <div className="field__label">Email</div>
              <input value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required type="email" />
            </label>
            <label className="field">
              <div className="field__label">Phone</div>
              <input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
            </label>
          </div>
          <div className="two">
            <label className="field">
              <div className="field__label">Department</div>
              <input value={form.department} onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))} />
            </label>
            <label className="field">
              <div className="field__label">Year</div>
              <input value={form.year} onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))} type="number" min="1" max="8" />
            </label>
          </div>
          <button className="btn">Create</button>
        </form>
      </section>
    </div>
  );
}

function StudentRow({ s, client, onUpdated, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(() => ({
    studentId: s.studentId || "",
    fullName: s.fullName || "",
    email: s.email || "",
    department: s.department || "",
    year: s.year ?? "",
  }));

  useEffect(() => {
    setDraft({
      studentId: s.studentId || "",
      fullName: s.fullName || "",
      email: s.email || "",
      department: s.department || "",
      year: s.year ?? "",
    });
  }, [s]);

  async function save() {
    setSaving(true);
    try {
      const next = await client.updateStudent(s._id, {
        ...draft,
        year: draft.year === "" ? undefined : Number(draft.year),
      });
      onUpdated(next);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="table__row">
      <div>{editing ? <input value={draft.studentId} onChange={(e) => setDraft((p) => ({ ...p, studentId: e.target.value }))} /> : s.studentId}</div>
      <div>{editing ? <input value={draft.fullName} onChange={(e) => setDraft((p) => ({ ...p, fullName: e.target.value }))} /> : s.fullName}</div>
      <div>{editing ? <input value={draft.email} onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))} /> : s.email}</div>
      <div>{editing ? <input value={draft.department} onChange={(e) => setDraft((p) => ({ ...p, department: e.target.value }))} /> : s.department || "-"}</div>
      <div>{editing ? <input type="number" min="1" max="8" value={draft.year} onChange={(e) => setDraft((p) => ({ ...p, year: e.target.value }))} /> : (s.year ?? "-")}</div>
      <div className="actions">
        {editing ? (
          <>
            <button className="btn btn--small" onClick={save} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </button>
            <button className="btn btn--ghost btn--small" onClick={() => setEditing(false)} disabled={saving}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <button className="btn btn--ghost btn--small" onClick={() => setEditing(true)}>
              Edit
            </button>
            <button className="btn btn--danger btn--small" onClick={onDelete}>
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
