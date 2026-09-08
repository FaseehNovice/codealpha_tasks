import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import LoadingSpinner from "./LoadingSpinner";

export default function RightPanel() {
	const { authUser } = useAuth();
	const [users, setUsers] = useState([]);
	const [loading, setLoading] = useState(true);
	const [followingIds, setFollowingIds] = useState(new Set());

	useEffect(() => {
		const load = async () => {
			try {
				const { data } = await api.get("/users/suggested");
				setUsers(data);
			} catch {
				// quietly skip suggestions if this fails
			} finally {
				setLoading(false);
			}
		};
		load();
	}, []);

	const handleFollow = async (id) => {
		setFollowingIds((prev) => new Set(prev).add(id));
		try {
			await api.post(`/users/follow/${id}`);
		} catch (err) {
			setFollowingIds((prev) => {
				const next = new Set(prev);
				next.delete(id);
				return next;
			});
			toast.error(err.response?.data?.error || "Couldn't follow user");
		}
	};

	if (!authUser) return null;

	return (
		<aside className="right-panel">
			<div className="panel-card">
				<h3>Who to follow</h3>
				{loading && <LoadingSpinner />}
				{!loading && users.length === 0 && (
					<p style={{ color: "var(--muted)", fontSize: 14 }}>No suggestions right now.</p>
				)}
				{users.map((u) => (
					<div className="suggested-row" key={u._id}>
						<img className="avatar sm" src={u.profileImg || "/default-avatar.svg"} alt={u.username} />
						<div className="names">
							<Link to={`/profile/${u.username}`} className="fullname">{u.fullName}</Link>
							<div className="username">@{u.username}</div>
						</div>
						<button
							className={`btn-outline ${followingIds.has(u._id) ? "following" : ""}`}
							onClick={() => handleFollow(u._id)}
							disabled={followingIds.has(u._id)}
						>
							{followingIds.has(u._id) ? "Following" : "Follow"}
						</button>
					</div>
				))}
			</div>
		</aside>
	);
}
