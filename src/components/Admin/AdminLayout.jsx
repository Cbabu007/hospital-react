import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import "./AdminLayout.css";
import logo from "../../assets/logo.png";

export default function AdminLayout({ children }) {
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);
	const sidebarRef = useRef(null);
	const menuToggleRef = useRef(null);
	const { logout } = useContext(AuthContext);
	const navigate = useNavigate();

	const toggleSidebar = () => {
		setIsSidebarOpen((prev) => !prev);
	};

	const handleSignOut = (event) => {
		event.preventDefault();
		logout();
		navigate("/", { replace: true });
	};

	useEffect(() => {
		
		const handlePopState = () => {
			window.history.go(1);
		};

		window.history.pushState(null, "", window.location.href);
		window.addEventListener("popstate", handlePopState);

		return () => {
			window.removeEventListener("popstate", handlePopState);
		};
	}, []);

	useEffect(() => {
		const handleDocumentClick = (event) => {
			if (window.innerWidth > 700 || !isSidebarOpen) {
				return;
			}

			const clickedInsideSidebar = sidebarRef.current?.contains(event.target);
			const clickedMenuToggle = menuToggleRef.current?.contains(event.target);

			if (!clickedInsideSidebar && !clickedMenuToggle) {
				setIsSidebarOpen(false);
			}
		};

		document.addEventListener("click", handleDocumentClick);

		return () => {
			document.removeEventListener("click", handleDocumentClick);
		};
	}, [isSidebarOpen]);

	return (
		<div className="admin-frame">
			<button
				ref={menuToggleRef}
				className="menu-toggle"
				id="menuToggle"
				onClick={toggleSidebar}
				type="button"
				aria-label="Toggle menu"
			>
				<span />
				<span />
				<span />
			</button>

			<nav
				ref={sidebarRef}
				className={`sidebar ${isSidebarOpen ? "open" : ""}`}
				id="sidebarNav"
			>
				<div className="sidebar-top-wrap">
					<div className="circle">
						<img
							src={logo}
							alt="Logo"
							className="logo-image"
						/>
					</div>

					<div className="menu">
						<a
							href="/admin/human-resources"
							className="menu-link"
							onClick={(event) => {
								event.preventDefault();
								navigate("/admin/human-resources", { replace: true });
							}}
						>
							Human Resources
						</a>

						<a
							href="/admin/login-management"
							className="menu-link"
							onClick={(event) => {
								event.preventDefault();
								navigate("/admin/login-management", { replace: true });
							}}
						>
							Login Management
						</a>

						<a
							href="/admin/inpatient-bed-management"
							className="menu-link"
							onClick={(event) => {
								event.preventDefault();
								navigate("/admin/inpatient-bed-management", { replace: true });
							}}
						>
							Inpatient Bed
							<span className="menu-sub-text">Management</span>
						</a>

						<a
							href="/admin/patient-feedback"
							className="menu-link"
							onClick={(event) => {
								event.preventDefault();
								navigate("/admin/patient-feedback", { replace: true });
							}}
						>
							Patient Feedback
						</a>

						<a
							href="/admin/appointment"
							className="menu-link"
							onClick={(event) => {
								event.preventDefault();
								navigate("/admin/appointment", { replace: true });
							}}
						>
							Appointment
						</a>
					</div>
				</div>

				<div className="sidebar-bottom-wrap">
					<hr className="sidebar-divider" />
					<a
						href="/"
						className="logout"
						onClick={handleSignOut}
					>
						Sign Out
					</a>
				</div>
			</nav>

			<div className="right-panel">
				<div className="main-frame">{children}</div>
			</div>
		</div>
	);
}
