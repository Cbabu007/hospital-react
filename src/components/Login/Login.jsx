import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import "./login.css";

export default function Login() {

  const { login, signup } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loginData, setLoginData] = useState({
    username: "",
    password: "",
  });

  const [signupData, setSignupData] = useState({
    name: "",
    mobile: "",
    email: "",
    username: "",
    password: "",
  });

  const [showSignup, setShowSignup] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotType, setForgotType] = useState("");
  const [forgotMobile, setForgotMobile] = useState("");
  const [forgotResult, setForgotResult] = useState("");
  const [showPasswordRules, setShowPasswordRules] = useState(false);
  const [message, setMessage] = useState("");
  const [signupTouched, setSignupTouched] = useState({
    name: false,
    mobile: false,
    email: false,
    username: false,
    password: false,
  });

  const isNameValid = (name) => /^[A-Za-z ]{2,}$/.test(name.trim());
  const isMobileValid = (mobile) => /^\d{10}$/.test(mobile);
  const isEmailValid = (email) => /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email.trim());
  const isUsernameValid = (username) => /^[A-Za-z0-9_]{4,15}$/.test(username.trim());
  const isPasswordValid = (password) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{10}$/.test(password);

  const getPasswordChecks = (password) => ({
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
    exactTen: password.length === 10,
  });

  const getSignupFieldClass = (fieldName) => {
    if (!signupTouched[fieldName]) {
      return "";
    }

    const value = signupData[fieldName];

    if (fieldName === "name") {
      return isNameValid(value) ? "is-valid-custom" : "is-invalid-custom";
    }

    if (fieldName === "mobile") {
      return isMobileValid(value) ? "is-valid-custom" : "is-invalid-custom";
    }

    if (fieldName === "email") {
      return isEmailValid(value) ? "is-valid-custom" : "is-invalid-custom";
    }

    if (fieldName === "username") {
      return isUsernameValid(value) ? "is-valid-custom" : "is-invalid-custom";
    }

    return isPasswordValid(value) ? "is-valid-custom" : "is-invalid-custom";
  };

  const markSignupTouched = (fieldName) => {
    setSignupTouched((prev) => ({ ...prev, [fieldName]: true }));
  };


  const handleLogin = (e) => {
    e.preventDefault();

    const result = login(loginData.username, loginData.password);

    if (!result.success) {
      alert("Invalid username or password!");
      return;
    }

    navigate(result.role === "admin" ? "/admin" : "/user", { replace: true });
  };


  const handleSignup = (e) => {
    e.preventDefault();

    setSignupTouched({
      name: true,
      mobile: true,
      email: true,
      username: true,
      password: true,
    });

    if (!isNameValid(signupData.name)) {
      setMessage("Name is required (only letters, min 2 characters)");
      return;
    }

    if (!isMobileValid(signupData.mobile)) {
      setMessage("Phone number must be exactly 10 digits");
      return;
    }

    if (!isEmailValid(signupData.email)) {
      setMessage("Enter a valid email like example@gmail.com or .in");
      return;
    }

    if (!isUsernameValid(signupData.username)) {
      setMessage("Username must be 4-15 characters (letters, numbers, underscore)");
      return;
    }

    if (!isPasswordValid(signupData.password)) {
      setMessage("Password must contain 1 uppercase, 1 lowercase, 1 number, 1 special character and be exactly 10 characters. Example: #Babu12345");
      return;
    }

    const result = signup(signupData);

    if (!result.success) {
      setMessage(result.message);
      return;
    }

    setMessage("Registered successfully!");
    setSignupData({
      name: "",
      mobile: "",
      email: "",
      username: "",
      password: "",
    });
    setSignupTouched({
      name: false,
      mobile: false,
      email: false,
      username: false,
      password: false,
    });
  };


  const handleForgotGet = () => {
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const normalizedForgotMobile = forgotMobile.replace(/\D/g, "").slice(-10);
    const foundUser = users.find((user) => {
      const normalizedStoredMobile = String(user.mobile || "").replace(/\D/g, "").slice(-10);
      return normalizedStoredMobile === normalizedForgotMobile;
    });

    if (!forgotMobile.trim()) {
      setForgotResult("Please enter mobile number");
      return;
    }

    if (!foundUser) {
      setForgotResult("Mobile number not found");
      return;
    }

    if (forgotType === "username") {
      setForgotResult(`Your username: ${foundUser.username}`);
      return;
    }

    setForgotResult(`Your password: ${foundUser.password}`);
  };

  const passwordChecks = getPasswordChecks(signupData.password);

  return (
    <div className="login-container">
      <button
        type="button"
        className="login-home-btn"
        onClick={() => navigate("/")}
        aria-label="Go to home"
        title="Home"
      >
        <i className="fa-solid fa-house"></i>
      </button>

     
      <div className="login-left d-flex flex-column justify-content-center">

        {!showForgot ? (
          <>
            <div className="form-title">Sign In</div>

            <form onSubmit={handleLogin}>
              <div className="mb-3">
                <label className="form-label">Username</label>
                <div className="icon-input-wrap">
                  <i className="fa-solid fa-user input-icon"></i>
                  <input
                    type="text"
                    className="form-control"
                    value={loginData.username}
                    onChange={(e) =>
                      setLoginData({ ...loginData, username: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Password</label>
                <div className="icon-input-wrap">
                  <i className="fa-solid fa-lock input-icon"></i>
                  <input
                    type="password"
                    className="form-control"
                    value={loginData.password}
                    onChange={(e) =>
                      setLoginData({ ...loginData, password: e.target.value })
                    }
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary w-100">
                Sign In
              </button>

              <div className="d-flex justify-content-between mt-3">
                <span
                  className="link"
                  onClick={() => {
                    setShowForgot(true);
                    setForgotType("username");
                    setForgotResult("");
                    setForgotMobile("");
                  }}
                >
                  Forgot Username?
                </span>

                <span
                  className="link"
                  onClick={() => {
                    setShowForgot(true);
                    setForgotType("password");
                    setForgotResult("");
                    setForgotMobile("");
                  }}
                >
                  Forgot Password?
                </span>
              </div>
            </form>
          </>
        ) : (
          <>
            <div className="form-title">
              {forgotType === "username"
                ? "Forgot Username"
                : "Forgot Password"}
            </div>

            <input
              type="text"
              className="form-control mb-3"
              placeholder="Enter Mobile Number"
              value={forgotMobile}
              onChange={(e) => {
                setForgotMobile(e.target.value);
                setForgotResult("");
              }}
            />

            <button className="btn btn-primary w-100" onClick={handleForgotGet}>
              Get
            </button>

            <div className="forgot-result">{forgotResult}</div>

            <div
              className="link mt-2"
              onClick={() => {
                setShowForgot(false);
                setForgotResult("");
                setForgotMobile("");
              }}
            >
              Back to Login
            </div>
          </>
        )}
      </div>

      
      <div className="login-right d-flex flex-column align-items-center justify-content-center">

        {!showSignup ? (
          <button
            type="button"
            className="btn-gradient-signup mt-4"
            onClick={() => setShowSignup(true)}
          >
            Sign Up
          </button>
        ) : (
          <div className="signup-panel">
            <div className="signup-scroll-area" tabIndex={0}>
              <div className="form-title">New Register</div>

              <form onSubmit={handleSignup}>
                <label className="form-label">Name</label>
                <input
                  className={`form-control mb-2 ${getSignupFieldClass("name")}`}
                  placeholder="Name"
                  value={signupData.name}
                  onChange={(e) => {
                    setSignupData({ ...signupData, name: e.target.value });
                    markSignupTouched("name");
                    setMessage("");
                  }}
                  onBlur={() => {
                    setMessage("");
                    markSignupTouched("name");
                  }}
                />

                <label className="form-label">Phone Number</label>
                <div className={`mobile-input-wrap mb-2 ${getSignupFieldClass("mobile")}`}>
                  <span className="mobile-prefix">+91</span>
                  <input
                    className="form-control mobile-input"
                    placeholder="Phone Number"
                    value={signupData.mobile}
                    onChange={(e) => {
                      const onlyDigits = e.target.value.replace(/\D/g, "").slice(0, 10);
                      setSignupData({ ...signupData, mobile: onlyDigits });
                      markSignupTouched("mobile");
                      setMessage("");
                    }}
                    onBlur={() => {
                      setMessage("");
                      markSignupTouched("mobile");
                    }}
                    maxLength={10}
                  />
                </div>

                <label className="form-label">Email</label>
                <input
                  className={`form-control mb-2 ${getSignupFieldClass("email")}`}
                  placeholder="Email"
                  value={signupData.email}
                  onChange={(e) => {
                    setSignupData({ ...signupData, email: e.target.value });
                    markSignupTouched("email");
                    setMessage("");
                  }}
                  onBlur={() => {
                    setMessage("");
                    markSignupTouched("email");
                  }}
                />

                <label className="form-label">Username</label>
                <input
                  className={`form-control mb-2 ${getSignupFieldClass("username")}`}
                  placeholder="Username"
                  value={signupData.username}
                  onChange={(e) => {
                    setSignupData({ ...signupData, username: e.target.value });
                    markSignupTouched("username");
                    setMessage("");
                  }}
                  onBlur={() => {
                    setMessage("");
                    markSignupTouched("username");
                  }}
                />

                <label className="form-label">Password</label>
                <div className="password-input-wrap mb-2">
                  <input
                    type="password"
                    className={`form-control ${getSignupFieldClass("password")}`}
                    placeholder="Password"
                    value={signupData.password}
                    onChange={(e) => {
                      setSignupData({
                        ...signupData,
                        password: e.target.value.slice(0, 10),
                      });
                      markSignupTouched("password");
                      setMessage("");
                    }}
                    onBlur={() => {
                      setMessage("");
                      markSignupTouched("password");
                    }}
                    maxLength={10}
                  />
                  <button
                    type="button"
                    className="password-rule-toggle"
                    onClick={() => setShowPasswordRules((prev) => !prev)}
                    title="Password rules"
                    aria-label="Toggle password rules"
                  >
                    <i className="fa-solid fa-circle-info"></i>
                  </button>
                </div>

                {showPasswordRules && (
                  <div className="password-rules mb-2">
                    <div className={passwordChecks.hasUpper ? "rule ok" : "rule not-ok"}>1 uppercase letter</div>
                    <div className={passwordChecks.hasLower ? "rule ok" : "rule not-ok"}>1 lowercase letter</div>
                    <div className={passwordChecks.hasNumber ? "rule ok" : "rule not-ok"}>1 number</div>
                    <div className={passwordChecks.hasSpecial ? "rule ok" : "rule not-ok"}>1 special character</div>
                    <div className={passwordChecks.exactTen ? "rule ok" : "rule not-ok"}>Exactly 10 characters</div>
                  </div>
                )}

                <button type="submit" className="btn btn-primary w-100">
                  Register
                </button>
              </form>

              <div className="success-message">{message}</div>

              <div
                className="link mt-2"
                onClick={() => {
                  setShowSignup(false);
                  setMessage("");
                }}
              >
                Back
              </div>
            </div>

          </div>
        )}
      </div>

    </div>
  );
}