import { useState } from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiMessageCircle, FiTrash2 } from "react-icons/fi";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { formatRelativeTime } from "../utils/formatTime";
import toast from "react-hot-toast";

export default function Post({ post, onDeleted }) {
	const { authUser } = useAuth();
	const [likes, setLikes] = useState(post.likes || []);
	const [comments, setComments] = useState(post.comments || []);
	const [showComments, setShowComments] = useState(false);
	const [commentText, setCommentText] = useState("");
	const [liking, setLiking] = useState(false);
	const [commenting, setCommenting] = useState(false);
	const [deleting, setDeleting] = useState(false);

	const isLiked = likes.includes(authUser?._id);
	const isOwner = post.user?._id === authUser?._id;

	const handleLike = async () => {
		if (liking) return;
		setLiking(true);
		const prevLikes = likes;
		setLikes(isLiked ? likes.filter((id) => id !== authUser._id) : [...likes, authUser._id]);
		try {
			const { data } = await api.post(`/posts/like/${post._id}`);
			setLikes(data);
		} catch (err) {
			setLikes(prevLikes);
			toast.error(err.response?.data?.error || "Couldn't update like");
		} finally {
			setLiking(false);
		}
	};

	const handleComment = async (e) => {
		e.preventDefault();
		if (!commentText.trim() || commenting) return;
		setCommenting(true);
		try {
			const { data } = await api.post(`/posts/comment/${post._id}`, { text: commentText.trim() });
			setComments(data.comments);
			setCommentText("");
		} catch (err) {
			toast.error(err.response?.data?.error || "Couldn't post comment");
		} finally {
			setCommenting(false);
		}
	};

	const handleDelete = async () => {
		if (deleting) return;
		if (!window.confirm("Delete this post?")) return;
		setDeleting(true);
		try {
			await api.delete(`/posts/${post._id}`);
			toast.success("Post deleted");
			onDeleted?.(post._id);
		} catch (err) {
			toast.error(err.response?.data?.error || "Couldn't delete post");
			setDeleting(false);
		}
	};

	return (
		<article className="post">
			<Link to={`/profile/${post.user?.username}`}>
				<img className="avatar" src={post.user?.profileImg || "/default-avatar.svg"} alt={post.user?.username} />
			</Link>

			<div className="post-main">
				<div className="post-head">
					<Link to={`/profile/${post.user?.username}`} className="fullname">{post.user?.fullName}</Link>
					<span className="username">@{post.user?.username}</span>
					<span className="dot">·</span>
					<span className="time">{formatRelativeTime(post.createdAt)}</span>
					{isOwner && (
						<button className="post-delete" onClick={handleDelete} disabled={deleting} title="Delete post">
							<FiTrash2 />
						</button>
					)}
				</div>

				{post.text && <p className="post-text">{post.text}</p>}
				{post.img && <img className="post-img" src={post.img} alt="" />}

				<div className="post-actions">
					<button className="post-action comment" onClick={() => setShowComments((s) => !s)}>
						<FiMessageCircle /> {comments.length}
					</button>
					<button className={`post-action ${isLiked ? "liked" : ""}`} onClick={handleLike}>
						<FiHeart /> {likes.length}
					</button>
				</div>

				{showComments && (
					<div className="comments-panel">
						{comments.map((c, i) => (
							<div className="comment-row" key={c._id || i}>
								<img className="avatar sm" src={c.user?.profileImg || "/default-avatar.svg"} alt="" />
								<div className="bubble">
									<span className="fullname">{c.user?.fullName}</span>
									<span className="username">@{c.user?.username}</span>
									<div>{c.text}</div>
								</div>
							</div>
						))}
						<form className="comment-form" onSubmit={handleComment}>
							<input
								placeholder="Post a reply"
								value={commentText}
								onChange={(e) => setCommentText(e.target.value)}
								maxLength={300}
							/>
							<button type="submit" disabled={!commentText.trim() || commenting}>
								Reply
							</button>
						</form>
					</div>
				)}
			</div>
		</article>
	);
}
