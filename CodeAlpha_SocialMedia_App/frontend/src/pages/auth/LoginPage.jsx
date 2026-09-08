import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import LoadingSpinner from "../../components/LoadingSpinner";
import toast from "react-hot-toast";

export default function LoginPage() {
	const { login } = useAuth();
	const navigate = useNavigate();
	const [form, setForm] = useState({ username: "", password: "" });
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState("");

	const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");
		setSubmitting(true);
		try {
			await login(form);
			navigate("/");
		} catch (err) {
			setError(err.response?.data?.error || "Couldn't log in. Check your details and try again.");
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<div className="auth-wrap">
			<div className="auth-visual">
				<h2>Every thought has a pulse. Find out who's feeling it too.</h2>
			</div>
			<div className="auth-form-side">
				<form className="auth-form" onSubmit={handleSubmit}>
					<div className="wordmark">Pulse<span className="dot">·</span></div>
					<h1>Log in to your account</h1>

					<div className="field">
						<label htmlFor="username">Username</label>
						<input id="username" name="username" value={form.username} onChange={handleChange} required autoFocus />
					</div>
					<div className="field">
						<label htmlFor="password">Password</label>
						<input id="password" name="password" type="password" value={form.password} onChange={handleChange} required />
					</div>

					{error && <div className="field-error">{error}</div>}

					<button className="btn-primary auth-submit" type="submit" disabled={submitting}>
						{submitting ? <LoadingSpinner light /> : "Log in"}
					</button>

					<div className="auth-switch">
						Don't have an account? <Link to="/signup">Sign up</Link>
					</div>
				</form>
			</div>
		</div>
	);
}
