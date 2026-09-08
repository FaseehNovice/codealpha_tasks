import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "./LoadingSpinner";

export default function ProtectedRoute({ children }) {
	const { authUser, loading } = useAuth();

	if (loading) {
		return (
			<div className="page-loading">
				<LoadingSpinner />
			</div>
		);
	}

	if (!authUser) return <Navigate to="/login" replace />;

	return children;
}
