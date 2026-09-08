import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import LoadingSpinner from "../../components/LoadingSpinner";

export default function SignUpPage() {
	const { signup } = useAuth();
	const navigate = useNavigate();
	const [form, setForm] = useState({ fullName: "", username: "", email: "", password: "" });
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState("");

	const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");
		if (form.password.length < 6) {
			setError("Password must be at least 6 characters long.");
			return;
		}
		setSubmitting(true);
		try {
			await signup(form);
			navigate("/");
		} catch (err) {
			setError(err.response?.data?.error || "Couldn't create your account.");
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
					<h1>Create your account</h1>

					<div className="field">
						<label htmlFor="fullName">Full name</label>
						<input id="fullName" name="fullName" value={form.fullName} onChange={handleChange} required autoFocus />
					</div>
					<div className="field">
						<label htmlFor="username">Username</label>
						<input id="username" name="username" value={form.username} onChange={handleChange} required />
					</div>
					<div className="field">
						<label htmlFor="email">Email</label>
						<input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
					</div>
					<div className="field">
						<label htmlFor="password">Password</label>
						<input id="password" name="password" type="password" value={form.password} onChange={handleChange} required />
					</div>

					{error && <div className="field-error">{error}</div>}

					<button className="btn-primary auth-submit" type="submit" disabled={submitting}>
						{submitting ? <LoadingSpinner light /> : "Sign up"}
					</button>

					<div className="auth-switch">
						Already have an account? <Link to="/login">Log in</Link>
					</div>
				</form>
			</div>
		</div>
	);
}
