import { createContext, useContext, useState } from "react";
import axios from "axios";

// ─── API Base URL ─────────────────────────────────────────────────────────────
// Priority: environment variable → any non-localhost in production → localhost dev fallback
const configured = import.meta.env.VITE_API_URL?.trim();
export const API_BASE_URL = (configured || "http://127.0.0.1:8000").replace(/\/+$/, "");

axios.defaults.baseURL = API_BASE_URL;
axios.defaults.timeout = 8000; // 8 second timeout — don't hang forever

// Attach stored token to every request automatically
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Mock Data (Guaranteed demo fallback) ────────────────────────────────────
// These are used when the backend is unreachable (common in AWS Amplify deployments
// where the frontend is deployed but the backend URL isn't configured yet).
const MOCK_USERS_KEY = "talentai_mock_users";

const getStoredMockUsers = () => {
  try {
    const saved = localStorage.getItem(MOCK_USERS_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};

const saveMockUsers = (users) => {
  try {
    localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
  } catch {}
};

// Check if an error means the backend is simply unreachable
const isNetworkError = (err) => {
  if (!err) return false;
  // Network error (no response at all), or CORS block, or timeout
  if (!err.response) return true;
  // Backend responded with 5xx (server crash / cold start) — treat as unreachable for auth
  if (err.response?.status >= 500) return true;
  return false;
};

const mockLogin = (email, password) => {
  const users = getStoredMockUsers();
  const user = users[email.toLowerCase()];
  if (!user) throw new Error("No account found with that email address.");
  if (user.password !== password) throw new Error("Incorrect password.");
  const token = `mock_token_${btoa(email)}_${Date.now()}`;
  return { access_token: token, token_type: "bearer", user: { ...user } };
};

const mockRegister = (data) => {
  const users = getStoredMockUsers();
  const key = data.email.toLowerCase();
  if (users[key]) throw new Error("Email already registered.");
  const newUser = {
    id: Date.now(),
    email: data.email,
    first_name: data.first_name,
    last_name: data.last_name,
    role: data.role || "candidate",
    company: data.company || null,
    created_at: new Date().toISOString(),
  };
  users[key] = { ...newUser, password: data.password };
  saveMockUsers(users);
  return newUser;
};

// ─── Auth Context ─────────────────────────────────────────────────────────────
const AuthContext = createContext();

const restoreUser = () => {
  try {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(restoreUser);
  // Track whether we're running in mock mode (shown in UI as info badge)
  const [isMockMode, setIsMockMode] = useState(
    () => !!localStorage.getItem("talentai_mock_mode")
  );

  const persistUser = (userData, token, mock = false) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    if (mock) {
      localStorage.setItem("talentai_mock_mode", "1");
      setIsMockMode(true);
    } else {
      localStorage.removeItem("talentai_mock_mode");
      setIsMockMode(false);
    }
    setUser(userData);
  };

  // ── Login ──────────────────────────────────────────────────────────────────-
  const login = async (email, password) => {
    // 1. Try real backend first
    try {
      const res = await axios.post("/auth/login", { email, password });
      const { access_token, user: userData } = res.data;
      persistUser(userData, access_token, false);
      return userData;
    } catch (err) {
      // 2. If backend is unreachable → use mock auth
      if (isNetworkError(err)) {
        const result = mockLogin(email, password);
        persistUser(result.user, result.access_token, true);
        return result.user;
      }
      // 3. Backend reachable but returned 401 / 400 — real auth error
      throw err;
    }
  };

  // ── Register ───────────────────────────────────────────────────────────────
  const register = async (data) => {
    // 1. Try real backend first
    try {
      await axios.post("/auth/register", data);
      // Auto-login after registration
      return await login(data.email, data.password);
    } catch (err) {
      // 2. If backend is unreachable → use mock register
      if (isNetworkError(err)) {
        const newUser = mockRegister(data);
        // Auto-login in mock mode
        const token = `mock_token_${btoa(data.email)}_${Date.now()}`;
        // Store password so mock login works afterward
        const users = getStoredMockUsers();
        if (users[data.email.toLowerCase()]) {
          users[data.email.toLowerCase()].password = data.password;
          saveMockUsers(users);
        }
        persistUser(newUser, token, true);
        return newUser;
      }
      // 3. Real backend error (e.g. email already registered)
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("talentai_mock_mode");
    setUser(null);
    setIsMockMode(false);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, logout, isMockMode, API_BASE_URL }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
