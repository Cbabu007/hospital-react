import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";

import Login from "./components/Login/Login";
import Home from "./components/Home/Home";
import User from "./components/User/User";
import HumanResources from "./components/Admin/HumanResources/HumanResources";
import LoginManagement from "./components/Admin/LoginManagement/LoginManagement";
import InpatientBedManagement from "./components/Admin/InpatientBedManagement/InpatientBedManagement";
import PatientFeedback from "./components/Admin/PatientFeedback/PatientFeedback";
import Appointment from "./components/Admin/Appointment/Appointment";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <HumanResources />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/human-resources"
            element={
              <ProtectedRoute role="admin">
                <HumanResources />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/login-management"
            element={
              <ProtectedRoute role="admin">
                <LoginManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/inpatient-bed-management"
            element={
              <ProtectedRoute role="admin">
                <InpatientBedManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/patient-feedback"
            element={
              <ProtectedRoute role="admin">
                <PatientFeedback />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/appointment"
            element={
              <ProtectedRoute role="admin">
                <Appointment />
              </ProtectedRoute>
            }
          />

          <Route
            path="/user"
            element={
              <ProtectedRoute role="user">
                <User />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}