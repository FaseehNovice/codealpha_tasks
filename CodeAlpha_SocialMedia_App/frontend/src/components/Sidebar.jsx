import { NavLink } from "react-router-dom";
import { FiHome, FiBell, FiUser, FiLogOut } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function Sidebar() {
	const { authUser, logout } = useAuth();

	const handleLogout = async () => {
		try {
			await logout();
		} catch {
			toast.error("Couldn't log out");
		}
	};

	return (
		<aside className="sidebar">
			<div className="wordmark">
				Pulse<span className="dot">·</span>
			</div>

			<ul className="nav-list">
				<li>
					<NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
						<FiHome /> <span>Home</span>
					</NavLink>
				</li>
				<li>
					<NavLink to="/notifications" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
						<FiBell /> <span>Notifications</span>
					</NavLink>
				</li>
				{authUser && (
					<li>
						<NavLink to={`/profile/${authUser.username}`} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
							<FiUser /> <span>Profile</span>
						</NavLink>
					</li>
				)}
			</ul>

			{authUser && (
				<div className="sidebar-footer">
					<img
						className="avatar sm"
						src={authUser.profileImg || "/default-avatar.svg"}
						alt={authUser.username}
					/>
					<div className="names">
						<div className="fullname">{authUser.fullName}</div>
						<div className="username">@{authUser.username}</div>
					</div>
					<button onClick={handleLogout} title="Log out">
						<FiLogOut />
					</button>
				</div>
			)}
		</aside>
	);
}
