import { useEffect, useState } from "react";
import api from "../../api/axios";
import CreatePost from "../../components/CreatePost";
import Post from "../../components/Post";
import LoadingSpinner from "../../components/LoadingSpinner";
import toast from "react-hot-toast";

export default function HomePage() {
	const [tab, setTab] = useState("forYou"); // forYou | following
	const [posts, setPosts] = useState([]);
	const [loading, setLoading] = useState(true);

	const load = async (which) => {
		setLoading(true);
		try {
			const { data } = await api.get(which === "following" ? "/posts/following" : "/posts/all");
			setPosts(data);
		} catch (err) {
			toast.error(err.response?.data?.error || "Couldn't load posts");
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		load(tab);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [tab]);

	const handleCreated = (post) => setPosts((prev) => [post, ...prev]);
	const handleDeleted = (id) => setPosts((prev) => prev.filter((p) => p._id !== id));

	return (
		<>
			<header className="feed-header">
				<h1>Home</h1>
			</header>

			<div className="feed-tabs">
				<button className={`feed-tab ${tab === "forYou" ? "active" : ""}`} onClick={() => setTab("forYou")}>
					For you
				</button>
				<button className={`feed-tab ${tab === "following" ? "active" : ""}`} onClick={() => setTab("following")}>
					Following
				</button>
			</div>

			<CreatePost onCreated={handleCreated} />

			{loading && (
				<div className="page-loading">
					<LoadingSpinner />
				</div>
			)}

			{!loading && posts.length === 0 && (
				<div className="empty-state">
					<div className="title">Nothing here yet</div>
					<p>{tab === "following" ? "Follow a few people to see their posts here." : "Be the first to post something."}</p>
				</div>
			)}

			{!loading && posts.map((post) => (
				<Post key={post._id} post={post} onDeleted={handleDeleted} />
			))}
		</>
	);
}
