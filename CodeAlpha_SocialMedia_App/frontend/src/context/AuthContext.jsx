import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

// Your backend doesn't expose a GET /api/auth/me route, so there's no way to
// silently re-check the httpOnly cookie on a hard refresh. As a workaround,
// the last user object returned by login/signup is cached in localStorage and
// used to restore session state on load. See the note at the bottom of the
// chat response for the one route you can add server-side to make this fully
// correct (validate the cookie instead of trusting the cache).
const STORAGE_KEY = "authUser";

export function AuthProvider({ children }) {
	const [authUser, setAuthUser] = useState(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const cached = localStorage.getItem(STORAGE_KEY);
		if (cached) {
			try {
				setAuthUser(JSON.parse(cached));
			} catch {
				localStorage.removeItem(STORAGE_KEY);
			}
		}
		setLoading(false);
	}, []);

	const persist = (user) => {
		setAuthUser(user);
		if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
		else localStorage.removeItem(STORAGE_KEY);
	};

	const login = async ({ username, password }) => {
		const { data } = await api.post("/auth/login", { username, password });
		persist(data);
		return data;
	};

	const signup = async (payload) => {
		const { data } = await api.post("/auth/signup", payload);
		persist(data);
		return data;
	};

	const logout = async () => {
		await api.post("/auth/logout");
		persist(null);
	};

	const updateAuthUser = (partial) => {
		persist({ ...authUser, ...partial });
	};

	return (
		<AuthContext.Provider
			value={{ authUser, loading, login, signup, logout, updateAuthUser }}
		>
			{children}
		</AuthContext.Provider>
	);
}

export const useAuth = () => useContext(AuthContext);
