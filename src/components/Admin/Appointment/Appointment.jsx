import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "../AdminLayout";
import "./Appointment.css";

const APPOINTMENT_KEY = "appointment";
const BOOKED_APPOINTMENT_KEY = "Bookedappointment";
const ROWS_PER_PAGE = 4;

const safeRead = (key) => {
	try {
		const parsed = JSON.parse(localStorage.getItem(key) || "[]");
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
};

const getAppointmentId = (item, index) => {
	return String(item?.created || `${item?.date || ""}-${item?.name || ""}-${item?.mobile || ""}-${item?.doctorName || ""}-${index}`);
};

const getDateString = (value) => {
	const parsed = new Date(value);
	if (Number.isNaN(parsed.getTime())) {
		return "-";
	}

	return parsed.toISOString().slice(0, 10);
};

const getTimeString = (value) => {
	const parsed = new Date(value);
	if (Number.isNaN(parsed.getTime())) {
		return "-";
	}

	return parsed.toLocaleTimeString("en-IN", {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hour12: true,
	});
};

export default function Appointment() {
	const [selectedDate, setSelectedDate] = useState("");
	const [selectedAction, setSelectedAction] = useState("All");
	const [currentPage, setCurrentPage] = useState(1);
	const [appointments, setAppointments] = useState(() => safeRead(APPOINTMENT_KEY));
	const [bookedEntries, setBookedEntries] = useState(() => safeRead(BOOKED_APPOINTMENT_KEY));

	useEffect(() => {
		const onStorage = () => {
			setAppointments(safeRead(APPOINTMENT_KEY));
			setBookedEntries(safeRead(BOOKED_APPOINTMENT_KEY));
		};

		window.addEventListener("storage", onStorage);
		return () => window.removeEventListener("storage", onStorage);
	}, []);

	const statusById = useMemo(() => {
		const map = {};
		bookedEntries.forEach((entry) => {
			if (entry?.appointmentId) {
				map[entry.appointmentId] = entry.status;
			}
		});
		return map;
	}, [bookedEntries]);

	const indexedAppointments = useMemo(
		() => appointments.map((item, sourceIndex) => ({ item, sourceIndex })),
		[appointments],
	);

	const filteredAppointments = useMemo(() => {
		if (!selectedDate) {
			return indexedAppointments;
		}

		return indexedAppointments.filter(({ item }) => {
			const dateValue = item?.date || item?.created;
			return getDateString(dateValue) === selectedDate;
		});
	}, [indexedAppointments, selectedDate]);

	const actionFilteredAppointments = useMemo(() => {
		if (selectedAction === "All") {
			return filteredAppointments;
		}

		return filteredAppointments.filter(({ item, sourceIndex }) => {
			const appointmentId = getAppointmentId(item, sourceIndex);
			const status = statusById[appointmentId] || "Conform Book";
			return status === selectedAction;
		});
	}, [filteredAppointments, selectedAction, statusById]);

	const totalPages = Math.max(1, Math.ceil(actionFilteredAppointments.length / ROWS_PER_PAGE));

	useEffect(() => {
		setCurrentPage(1);
	}, [selectedDate, selectedAction]);

	useEffect(() => {
		if (currentPage > totalPages) {
			setCurrentPage(totalPages);
		}
	}, [currentPage, totalPages]);

	const paginatedAppointments = useMemo(() => {
		const start = (currentPage - 1) * ROWS_PER_PAGE;
		const end = start + ROWS_PER_PAGE;
		return actionFilteredAppointments.slice(start, end);
	}, [actionFilteredAppointments, currentPage]);

	const persistBookedEntries = (next) => {
		setBookedEntries(next);
		localStorage.setItem(BOOKED_APPOINTMENT_KEY, JSON.stringify(next));
	};

	const updateStatus = (appointment, sourceIndex, status) => {
		const appointmentId = getAppointmentId(appointment, sourceIndex);
		const withoutCurrent = bookedEntries.filter((entry) => entry.appointmentId !== appointmentId);
		const next = [
			...withoutCurrent,
			{
				appointmentId,
				status,
				date: appointment?.date || "",
				time: getTimeString(appointment?.created),
				name: appointment?.name || "",
				mobile: appointment?.mobile || "",
				email: appointment?.email || "",
				department: appointment?.doctorDept || "",
				doctorName: appointment?.doctorName || "",
				message: appointment?.message || "",
				updatedAt: new Date().toISOString(),
			},
		];

		persistBookedEntries(next);
	};

	return (
		<AdminLayout>
			<section className="ap-page">
				<div className="ap-box">
					<h2 className="ap-title">Appointment</h2>

					<div className="ap-filter-row">
						<div className="ap-filter-left">
							<label htmlFor="appointment-action-filter">Select Action</label>
							<select
								id="appointment-action-filter"
								value={selectedAction}
								onChange={(event) => setSelectedAction(event.target.value)}
							>
								<option value="All">All</option>
								<option value="Conform Book">Conform Book</option>
								<option value="Booked">Booked</option>
								<option value="Cancelled">Cancelled</option>
							</select>
						</div>

						<div className="ap-filter-right">
							<label htmlFor="appointment-date-filter">Filter By Date</label>
							<input
								id="appointment-date-filter"
								type="date"
								value={selectedDate}
								onChange={(event) => setSelectedDate(event.target.value)}
							/>
						</div>
					</div>

					<div className="ap-table-wrap">
						<table className="ap-table">
							<thead>
								<tr>
									<th>Date</th>
									<th>Time</th>
									<th>Name</th>
									<th>Mobile</th>
									<th>Email</th>
									<th>Department</th>
									<th>Doctor Name</th>
									<th>Message</th>
									<th>Action</th>
								</tr>
							</thead>
							<tbody>
								{actionFilteredAppointments.length === 0 ? (
									<tr>
										<td colSpan={9} className="ap-empty-row">No appointments found.</td>
									</tr>
								) : (
									paginatedAppointments.map(({ item, sourceIndex }) => {
										const appointmentId = getAppointmentId(item, sourceIndex);
										const status = statusById[appointmentId] || "";

										return (
											<tr key={appointmentId}>
												<td>{getDateString(item?.date || item?.created)}</td>
												<td>{getTimeString(item?.created)}</td>
												<td>{item?.name || "-"}</td>
												<td>{item?.mobile || "-"}</td>
												<td>{item?.email || "-"}</td>
												<td>{item?.doctorDept || "-"}</td>
												<td>{item?.doctorName || "-"}</td>
												<td>{item?.message || "-"}</td>
												<td className="ap-action-cell">
													<button
														type="button"
														className={`ap-status-btn ${status === "Booked" ? "booked" : status === "Cancelled" ? "cancelled" : "confirm"}`}
														onClick={() => updateStatus(item, sourceIndex, "Booked")}
														disabled={status === "Booked"}
													>
														{status === "Booked" ? "Booked" : status === "Cancelled" ? "Cancelled" : "Conform Book"}
													</button>
													<button
														type="button"
														className="ap-cancel-icon-btn"
														onClick={() => updateStatus(item, sourceIndex, "Cancelled")}
														aria-label="Cancel booking"
													>
														<i className="fa-solid fa-trash" aria-hidden="true" />
													</button>
												</td>
											</tr>
										);
									})
								)}
							</tbody>
						</table>
					</div>

					{actionFilteredAppointments.length > 0 ? (
						<div className="ap-pagination">
							<button
								type="button"
								className="ap-page-btn"
								onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
								disabled={currentPage === 1}
							>
								Prev
							</button>
							<span className="ap-page-text">Page {currentPage} of {totalPages}</span>
							<button
								type="button"
								className="ap-page-btn"
								onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
								disabled={currentPage === totalPages}
							>
								Next
							</button>
						</div>
					) : null}
				</div>
			</section>
		</AdminLayout>
	);
}
