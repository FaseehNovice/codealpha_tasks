import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiUserPlus, FiTrash2 } from "react-icons/fi";
import api from "../../api/axios";
import LoadingSpinner from "../../components/LoadingSpinner";
import toast from "react-hot-toast";

export default function NotificationsPage() {
	const [notifications, setNotifications] = useState([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const load = async () => {
			try {
				const { data } = await api.get("/notifications");
				setNotifications(data);
			} catch (err) {
				toast.error(err.response?.data?.error || "Couldn't load notifications");
			} finally {
				setLoading(false);
			}
		};
		load();
	}, []);

	const handleClearAll = async () => {
		if (!window.confirm("Delete all notifications?")) return;
		try {
			await api.delete("/notifications");
			setNotifications([]);
		} catch (err) {
			toast.error(err.response?.data?.error || "Couldn't clear notifications");
		}
	};

	return (
		<>
			<header className="feed-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
				<h1>Notifications</h1>
				{notifications.length > 0 && (
					<button className="post-delete" onClick={handleClearAll} title="Clear all">
						<FiTrash2 />
					</button>
				)}
			</header>

			{loading && (
				<div className="page-loading">
					<LoadingSpinner />
				</div>
			)}

			{!loading && notifications.length === 0 && (
				<div className="empty-state">
					<div className="title">No notifications yet</div>
					<p>Likes and follows will show up here.</p>
				</div>
			)}

			{!loading && notifications.map((n) => (
				<Link to={`/profile/${n.from?.username}`} key={n._id} className={`notif-row ${n.read ? "" : "unread"}`}>
					<span className={`notif-icon ${n.type}`}>
						{n.type === "like" ? <FiHeart /> : <FiUserPlus />}
					</span>
					<img className="avatar sm" src={n.from?.profileImg || "/default-avatar.svg"} alt="" />
					<span className="notif-text">
						<span className="fullname">@{n.from?.username}</span>{" "}
						{n.type === "like" ? "liked your post" : "started following you"}
					</span>
				</Link>
			))}
		</>
	);
}
