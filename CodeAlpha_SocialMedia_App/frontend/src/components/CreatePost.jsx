import { useRef, useState } from "react";
import { FiImage, FiX } from "react-icons/fi";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "./LoadingSpinner";
import toast from "react-hot-toast";

export default function CreatePost({ onCreated }) {
	const { authUser } = useAuth();
	const [text, setText] = useState("");
	const [img, setImg] = useState(null);
	const [posting, setPosting] = useState(false);
	const fileInputRef = useRef(null);

	const handleFileChange = (e) => {
		const file = e.target.files[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => setImg(reader.result);
		reader.readAsDataURL(file);
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!text.trim() && !img) return;
		setPosting(true);
		try {
			const { data } = await api.post("/posts/create", { text: text.trim(), img });
			onCreated?.(data);
			setText("");
			setImg(null);
			if (fileInputRef.current) fileInputRef.current.value = "";
		} catch (err) {
			toast.error(err.response?.data?.error || "Couldn't create post");
		} finally {
			setPosting(false);
		}
	};

	return (
		<form className="composer" onSubmit={handleSubmit}>
			<img className="avatar" src={authUser?.profileImg || "/default-avatar.svg"} alt="" />
			<div className="composer-body">
				<textarea
					placeholder="What's happening?"
					value={text}
					onChange={(e) => setText(e.target.value)}
					maxLength={500}
					rows={2}
				/>

				{img && (
					<div className="composer-preview">
						<img src={img} alt="attachment preview" />
						<button type="button" className="remove-img" onClick={() => setImg(null)}>
							<FiX />
						</button>
					</div>
				)}

				<div className="composer-actions">
					<label className="img-attach-btn">
						<FiImage />
						<input
							ref={fileInputRef}
							type="file"
							accept="image/*"
							hidden
							onChange={handleFileChange}
						/>
					</label>
					<button className="btn-primary" type="submit" disabled={posting || (!text.trim() && !img)}>
						{posting ? <LoadingSpinner light /> : "Post"}
					</button>
				</div>
			</div>
		</form>
	);
}
