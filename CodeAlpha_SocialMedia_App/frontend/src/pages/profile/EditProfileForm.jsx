import { useState } from "react";
import { FiX } from "react-icons/fi";
import api from "../../api/axios";
import LoadingSpinner from "../../components/LoadingSpinner";
import toast from "react-hot-toast";

export default function EditProfileForm({ profile, onClose, onSaved }) {
	const [form, setForm] = useState({
		fullName: profile.fullName || "",
		email: profile.email || "",
		username: profile.username || "",
		bio: profile.bio || "",
		link: profile.link || "",
		currentPassword: "",
		newPassword: "",
	});
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");
		setSaving(true);
		try {
			// Don't send empty password fields, or the backend's "must provide both" check will fire.
			const payload = { ...form };
			if (!payload.currentPassword && !payload.newPassword) {
				delete payload.currentPassword;
				delete payload.newPassword;
			}
			const { data } = await api.post("/users/update", payload);
			toast.success("Profile updated");
			onSaved(data);
		} catch (err) {
			setError(err.response?.data?.error || "Couldn't save changes");
		} finally {
			setSaving(false);
		}
	};

	return (
		<div className="modal-overlay" onClick={onClose}>
			<div className="modal-card" onClick={(e) => e.stopPropagation()}>
				<div className="modal-head">
					<h2>Edit profile</h2>
					<button onClick={onClose}><FiX /></button>
				</div>

				<form onSubmit={handleSubmit}>
					<div className="field">
						<label>Full name</label>
						<input name="fullName" value={form.fullName} onChange={handleChange} />
					</div>
					<div className="field">
						<label>Username</label>
						<input name="username" value={form.username} onChange={handleChange} />
					</div>
					<div className="field">
						<label>Email</label>
						<input name="email" type="email" value={form.email} onChange={handleChange} />
					</div>
					<div className="field">
						<label>Bio</label>
						<textarea name="bio" rows={3} value={form.bio} onChange={handleChange} maxLength={160} />
					</div>
					<div className="field">
						<label>Link</label>
						<input name="link" value={form.link} onChange={handleChange} placeholder="https://" />
					</div>
					<div className="field">
						<label>Current password</label>
						<input name="currentPassword" type="password" value={form.currentPassword} onChange={handleChange} placeholder="Only needed to change password" />
					</div>
					<div className="field">
						<label>New password</label>
						<input name="newPassword" type="password" value={form.newPassword} onChange={handleChange} />
					</div>

					{error && <div className="field-error">{error}</div>}

					<button className="btn-primary auth-submit" type="submit" disabled={saving}>
						{saving ? <LoadingSpinner light /> : "Save changes"}
					</button>
				</form>
			</div>
		</div>
	);
}
