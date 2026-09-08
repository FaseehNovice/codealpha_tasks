export default function LoadingSpinner({ light }) {
	return <span className={`spinner ${light ? "light" : ""}`} />;
}
