import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Sidebar from "./components/Sidebar";
import RightPanel from "./components/RightPanel";
import LoginPage from "./pages/auth/LoginPage";
import SignUpPage from "./pages/auth/SignUpPage";
import HomePage from "./pages/home/HomePage";
import ProfilePage from "./pages/profile/ProfilePage";
import NotificationsPage from "./pages/notifications/NotificationsPage";
import LoadingSpinner from "./components/LoadingSpinner";

function AppShell({ children }) {
	return (
		<div className="app-shell">
			<Sidebar />
			<main className="feed-col">{children}</main>
			<RightPanel />
		</div>
	);
}

function AppRoutes() {
	const { authUser, loading } = useAuth();

	if (loading) {
		return (
			<div className="page-loading">
				<LoadingSpinner />
			</div>
		);
	}

	return (
		<Routes>
			<Route path="/login" element={authUser ? <Navigate to="/" replace /> : <LoginPage />} />
			<Route path="/signup" element={authUser ? <Navigate to="/" replace /> : <SignUpPage />} />
			<Route
				path="/"
				element={
					<ProtectedRoute>
						<AppShell><HomePage /></AppShell>
					</ProtectedRoute>
				}
			/>
			<Route
				path="/notifications"
				element={
					<ProtectedRoute>
						<AppShell><NotificationsPage /></AppShell>
					</ProtectedRoute>
				}
			/>
			<Route
				path="/profile/:username"
				element={
					<ProtectedRoute>
						<AppShell><ProfilePage /></AppShell>
					</ProtectedRoute>
				}
			/>
			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
	);
}

export default function App() {
	return (
		<AuthProvider>
			<Toaster position="bottom-center" />
			<AppRoutes />
		</AuthProvider>
	);
}
