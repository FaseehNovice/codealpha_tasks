import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { FiArrowLeft, FiCamera, FiEdit2 } from "react-icons/fi";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Post from "../../components/Post";
import LoadingSpinner from "../../components/LoadingSpinner";
import EditProfileForm from "./EditProfileForm";
import toast from "react-hot-toast";

export default function ProfilePage() {
	const { username } = useParams();
	const { authUser, updateAuthUser } = useAuth();

	const [profile, setProfile] = useState(null);
	const [loadingProfile, setLoadingProfile] = useState(true);
	const [tab, setTab] = useState("posts"); // posts | likes
	const [posts, setPosts] = useState([]);
	const [loadingPosts, setLoadingPosts] = useState(true);
	const [editing, setEditing] = useState(false);
	const [followBusy, setFollowBusy] = useState(false);
	const [uploading, setUploading] = useState(false);

	const coverInputRef = useRef(null);
	const avatarInputRef = useRef(null);

	const isOwnProfile = authUser?.username === username;
	const isFollowing = profile && authUser ? profile.followers.includes(authUser._id) : false;

	useEffect(() => {
		const loadProfile = async () => {
			setLoadingProfile(true);
			try {
				const { data } = await api.get(`/users/profile/${username}`);
				setProfile(data);
			} catch (err) {
				toast.error(err.response?.data?.error || "Couldn't load profile");
				setProfile(null);
			} finally {
				setLoadingProfile(false);
			}
		};
		loadProfile();
	}, [username]);

	useEffect(() => {
		const loadPosts = async () => {
			if (!profile) return;
			setLoadingPosts(true);
			try {
				const url = tab === "likes" ? `/posts/likes/${profile._id}` : `/posts/user/${profile.username}`;
				const { data } = await api.get(url);
				setPosts(data);
			} catch (err) {
				toast.error(err.response?.data?.error || "Couldn't load posts");
			} finally {
				setLoadingPosts(false);
			}
		};
		loadPosts();
	}, [tab, profile]);

	const handleFollow = async () => {
		if (followBusy) return;
		setFollowBusy(true);
		try {
			await api.post(`/users/follow/${profile._id}`);
			setProfile((p) => ({
				...p,
				followers: isFollowing
					? p.followers.filter((id) => id !== authUser._id)
					: [...p.followers, authUser._id],
			}));
		} catch (err) {
			toast.error(err.response?.data?.error || "Couldn't update follow status");
		} finally {
			setFollowBusy(false);
		}
	};

	const handleImageUpload = async (e, field) => {
		const file = e.target.files[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = async () => {
			setUploading(true);
			try {
				const { data } = await api.post("/users/update", { [field]: reader.result });
				setProfile(data);
				updateAuthUser({ [field]: data[field] });
				toast.success("Profile updated");
			} catch (err) {
				toast.error(err.response?.data?.error || "Couldn't upload image");
			} finally {
				setUploading(false);
			}
		};
		reader.readAsDataURL(file);
	};

	if (loadingProfile) {
		return (
			<div className="page-loading">
				<LoadingSpinner />
			</div>
		);
	}

	if (!profile) {
		return (
			<div className="empty-state">
				<div className="title">User not found</div>
				<p>There's no profile at @{username}.</p>
			</div>
		);
	}

	return (
		<>
			<header className="feed-header" style={{ display: "flex", alignItems: "center", gap: 16 }}>
				<FiArrowLeft onClick={() => window.history.back()} style={{ cursor: "pointer" }} />
				<div>
					<h1>{profile.fullName}</h1>
					<div style={{ color: "var(--muted)", fontSize: 13 }}>{posts.length} posts</div>
				</div>
			</header>

			<div
				className="profile-cover"
				style={profile.coverImg ? { backgroundImage: `url(${profile.coverImg})` } : undefined}
			>
				{isOwnProfile && (
					<button className="cover-edit" onClick={() => coverInputRef.current?.click()} disabled={uploading}>
						<FiCamera />
					</button>
				)}
				<input ref={coverInputRef} type="file" accept="image/*" hidden onChange={(e) => handleImageUpload(e, "coverImg")} />
			</div>

			<div className="profile-head">
				<div className="profile-head-top">
					{isOwnProfile ? (
						<button className="btn-outline" onClick={() => setEditing(true)}>
							<FiEdit2 style={{ marginRight: 6, verticalAlign: -2 }} /> Edit profile
						</button>
					) : (
						<button className={`btn-outline ${isFollowing ? "following" : ""}`} onClick={handleFollow} disabled={followBusy}>
							{isFollowing ? "Following" : "Follow"}
						</button>
					)}
				</div>

				<div className="avatar-edit-wrap">
					<img className="avatar lg" src={profile.profileImg || "/default-avatar.svg"} alt={profile.username} />
					{isOwnProfile && (
						<button className="edit-badge" onClick={() => avatarInputRef.current?.click()} disabled={uploading}>
							<FiCamera size={13} />
						</button>
					)}
					<input ref={avatarInputRef} type="file" accept="image/*" hidden onChange={(e) => handleImageUpload(e, "profileImg")} />
				</div>

				<div className="profile-name">{profile.fullName}</div>
				<div className="profile-username">@{profile.username}</div>
				{profile.bio && <p className="profile-bio">{profile.bio}</p>}
				{profile.link && (
					<div className="profile-link">
						<a href={profile.link} target="_blank" rel="noreferrer">{profile.link}</a>
					</div>
				)}
				<div className="profile-meta">
					<span><b>{profile.following.length}</b> Following</span>
					<span><b>{profile.followers.length}</b> Followers</span>
				</div>
			</div>

			<div className="feed-tabs">
				<button className={`feed-tab ${tab === "posts" ? "active" : ""}`} onClick={() => setTab("posts")}>Posts</button>
				<button className={`feed-tab ${tab === "likes" ? "active" : ""}`} onClick={() => setTab("likes")}>Likes</button>
			</div>

			{loadingPosts && (
				<div className="page-loading">
					<LoadingSpinner />
				</div>
			)}

			{!loadingPosts && posts.length === 0 && (
				<div className="empty-state">
					<div className="title">Nothing here yet</div>
				</div>
			)}

			{!loadingPosts && posts.map((post) => (
				<Post key={post._id} post={post} onDeleted={(id) => setPosts((prev) => prev.filter((p) => p._id !== id))} />
			))}

			{editing && (
				<EditProfileForm
					profile={profile}
					onClose={() => setEditing(false)}
					onSaved={(updated) => {
						setProfile((p) => ({ ...p, ...updated }));
						updateAuthUser(updated);
						setEditing(false);
					}}
				/>
			)}
		</>
	);
}
