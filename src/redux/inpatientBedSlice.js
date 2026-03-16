import { createSlice } from "@reduxjs/toolkit";
import {
	BED_BOOKINGS_KEY,
	PATIENT_COUNTER_KEY,
	getAvailableRoomNumbers,
} from "../components/Admin/InpatientBedManagement/bedStorage";

const safeRead = (key, fallbackValue) => {
	try {
		const raw = localStorage.getItem(key);
		if (!raw) {
			return fallbackValue;
		}

		const parsed = JSON.parse(raw);
		return parsed ?? fallbackValue;
	} catch {
		return fallbackValue;
	}
};

const extractNumericId = (id, prefix) => {
	if (typeof id !== "string" || !id.startsWith(prefix)) {
		return null;
	}

	const value = Number.parseInt(id.slice(prefix.length), 10);
	return Number.isNaN(value) ? null : value;
};

const getHighestBookedPatientNumber = (bookings) => {
	return bookings.reduce((maxValue, booking) => {
		const parsed = extractNumericId(booking?.patientId, "PAT");
		if (parsed === null) {
			return maxValue;
		}

		return Math.max(maxValue, parsed);
	}, 100000);
};

const persistState = (state) => {
	localStorage.setItem(BED_BOOKINGS_KEY, JSON.stringify(state.bookings));
	localStorage.setItem(PATIENT_COUNTER_KEY, String(state.lastPatientNumber));
};

const initialBookings = safeRead(BED_BOOKINGS_KEY, []);
const storedCounter = Number.parseInt(localStorage.getItem(PATIENT_COUNTER_KEY) || "0", 10);
const initialLastPatientNumber = Math.max(storedCounter, getHighestBookedPatientNumber(initialBookings), 100000);

const initialState = {
	bookings: initialBookings,
	lastPatientNumber: initialLastPatientNumber,
};

const inpatientBedSlice = createSlice({
	name: "inpatientBed",
	initialState,
	reducers: {
		reserveNextPatientId: (state) => {
			state.lastPatientNumber += 1;
			persistState(state);
		},
		addInpatientBooking: (state, action) => {
			const booking = action.payload;
			const selectedRoomNo = Number.parseInt(String(booking.roomNo), 10);
			const availableRooms = getAvailableRoomNumbers(booking.bedType, state.bookings);

			if (!availableRooms.includes(selectedRoomNo)) {
				return;
			}

			state.bookings.push({
				...booking,
				roomNo: selectedRoomNo,
				createdAt: booking.createdAt || new Date().toISOString(),
			});
			persistState(state);
		},
		deleteInpatientBooking: (state, action) => {
			state.bookings = state.bookings.filter((item) => item.patientId !== action.payload);
			persistState(state);
		},
		updateInpatientBooking: (state, action) => {
			const { originalPatientId, updatedBooking } = action.payload;
			const bookingIndex = state.bookings.findIndex(
				(item) => item.patientId === originalPatientId,
			);

			if (bookingIndex === -1) {
				return;
			}

			const selectedRoomNo = Number.parseInt(String(updatedBooking.roomNo), 10);
			const otherBookings = state.bookings.filter(
				(item) => item.patientId !== originalPatientId,
			);
			const availableRooms = getAvailableRoomNumbers(updatedBooking.bedType, otherBookings);

			if (!availableRooms.includes(selectedRoomNo)) {
				return;
			}

			state.bookings[bookingIndex] = {
				...state.bookings[bookingIndex],
				...updatedBooking,
				roomNo: selectedRoomNo,
			};
			persistState(state);
		},
	},
});

export const {
	reserveNextPatientId,
	addInpatientBooking,
	deleteInpatientBooking,
	updateInpatientBooking,
} = inpatientBedSlice.actions;

export default inpatientBedSlice.reducer;
