const KEY = "sms_auth_v1";

function safeParse(json) {
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export const authStorage = {
  getToken() {
    const raw = localStorage.getItem(KEY);
    const obj = raw ? safeParse(raw) : null;
    return obj?.token || null;
  },
  getUser() {
    const raw = localStorage.getItem(KEY);
    const obj = raw ? safeParse(raw) : null;
    return obj?.user || null;
  },
  set(token, user) {
    localStorage.setItem(KEY, JSON.stringify({ token, user }));
  },
  clear() {
    localStorage.removeItem(KEY);
  },
};

