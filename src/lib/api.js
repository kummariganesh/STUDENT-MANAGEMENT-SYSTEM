const DEFAULT_API_URL = "http://localhost:5000/api";

function getApiUrl() {
  return import.meta.env.VITE_API_URL || DEFAULT_API_URL;
}

async function request(path, { method = "GET", token, body } = {}) {
  const url = `${getApiUrl()}${path}`;
  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) data = await res.json();
  if (!res.ok) {
    const msg = (data && data.message) || `Request failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export function api({ token }) {
  return {
    health() {
      return request("/health");
    },
    register(body) {
      return request("/auth/register", { method: "POST", body });
    },
    login(body) {
      return request("/auth/login", { method: "POST", body });
    },
    listStudents({ q } = {}) {
      const qp = q ? `?q=${encodeURIComponent(q)}` : "";
      return request(`/students${qp}`, { token });
    },
    createStudent(body) {
      return request("/students", { method: "POST", token, body });
    },
    updateStudent(id, body) {
      return request(`/students/${id}`, { method: "PUT", token, body });
    },
    deleteStudent(id) {
      return request(`/students/${id}`, { method: "DELETE", token });
    },
  };
}

