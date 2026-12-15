import React, { useState } from "react";
import { HiEye, HiEyeSlash } from "react-icons/hi2";
import { Link } from "react-router-dom";

// 🚀 IMPORTANT: Ensure this path is correct for your project structure.
import { registerUser } from "../services/authService"; 

const validEmail = (email) => email.length <= 254 && /^[a-z0-9!#$%&'*+/=?^_{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_{|}~-]+)*@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(email) && email.indexOf("@") <= 64;

const registrationPasswordErrors = (password) => {
    const errors = [];
    if (password.length < 8) errors.push("Use at least 8 characters.");
    if (!/[A-Za-z]/.test(password)) errors.push("Include a letter (A-Z or a-z).");
    if (!/[0-9]/.test(password)) errors.push("Include a number (0-9).");
    if (!/[@#$%&*!]/.test(password)) errors.push("Include a special character (@#$%&*!).");
    if (/[\r\n\u2028\u2029]/.test(password)) errors.push("Remove line breaks.");
    if (new TextEncoder().encode(password).length > 72) errors.push("Use at most 72 bytes.");
    return errors.join(" ");
};

const Register = () => {
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
    
    const [formData, setFormData] = useState({
        fullName: "",
        businessName: "",
        email: "",
        mobile: "",
        password: "",
        confirmPassword: "",
    });
    
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [touched, setTouched] = useState({});
    const [serverErrors, setServerErrors] = useState({});
    const email = formData.email.trim().toLowerCase();
    const errors = {
        fullName: !formData.fullName.trim() && "Enter your full name.",
        businessName: !formData.businessName.trim() && "Enter your business name.",
        email: !validEmail(email) && "Enter a valid email address.",
        mobile: !/^[0-9]{10}$/.test(formData.mobile) && "Mobile number must be exactly 10 digits.",
        password: registrationPasswordErrors(formData.password),
        confirmPassword: (!formData.confirmPassword || formData.password !== formData.confirmPassword) && "Passwords do not match.",
        ...serverErrors,
    };
    const invalid = Object.values(errors).some(Boolean);
    const showError = name => touched[name] && errors[name] && (
        <p id={name + "-error"} role="alert" className="text-xs text-red-600 mt-1">{errors[name]}</p>
    );

    const handleChange = ({ target: { name, value } }) => {
        setTouched(previous => ({ ...previous, [name]: true }));
        if (name === "mobile" && !/^[0-9]{0,10}$/.test(value)) return;
        setServerErrors(previous => {
            const next = { ...previous };
            delete next[name];
            return next;
        });
        setMessage(null);
        setFormData(previous => ({ ...previous, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (invalid || isLoading || message?.type === "success") return;
        setIsLoading(true);
        setMessage(null);
        try {
            const response = await registerUser({ ...formData, email });
            setFormData(previous => ({ ...previous, password: "", confirmPassword: "" }));
            setMessage({
                type: "success",
                text: response.message || "Registration successful! Your account is pending admin approval. You will be able to log in after your account is approved.",
            });
            
        } catch (err) {
            // Handle registration errors (e.g., duplicate mobile/email)
            let errorText = "Registration failed. Please try again.";
            if (err.response && err.response.data && err.response.data.message) {
                errorText = err.response.data.message;
            } else if (err.message) {
                // For network/CORS errors
                errorText = `Network Error: ${err.message}`;
            }

            const field = err.response?.data?.field;
            if (Object.hasOwn(formData, field)) setServerErrors({ [field]: errorText });
            else setMessage({ type: "error", text: errorText });
            
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#00264B] via-[#0173AE] to-[#B0D6E9] p-4 font-sans">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-5">
                <h1 className="text-2xl font-bold text-[#00264B] text-center">
                    SmartDhandha
                </h1>
                <p className="text-sm text-gray-500 text-center mt-1">
                    {message?.type === "success" ? "Account pending approval" : "Create Your Business Account"}
                </p>
                
                {/* Message Alert Display */}
                {message && (
                    <div role={message.type === "success" ? "status" : "alert"}
                        className={`rounded-lg p-3 text-sm my-4 text-center ${
                            message.type === "success"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                        }`}
                    >
                        {message.text}
                    </div>
                )}
                
                {message?.type !== "success" && <form className="mt-5 space-y-3" onSubmit={handleSubmit}>
                    
                    {/* Full Name Input */}
                    <input
                        type="text"
                        name="fullName"
                        disabled={isLoading}
                        aria-describedby={touched.fullName && errors.fullName ? "fullName-error" : undefined}
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="Full Name"
                        required
                        className="mt-1 w-full border rounded-lg p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                    {showError("fullName")}
                    
                    {/* Business Name Input */}
                    <input
                        type="text"
                        name="businessName"
                        disabled={isLoading}
                        aria-describedby={touched.businessName && errors.businessName ? "businessName-error" : undefined}
                        value={formData.businessName}
                        onChange={handleChange}
                        placeholder="Business Name"
                        required
                        className="mt-1 w-full border rounded-lg p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                    {showError("businessName")}

                    {/* Email Input (now a regular field) */}
                    <input
                        type="email"
                        name="email"
                        disabled={isLoading}
                        aria-describedby={touched.email && errors.email ? "email-error" : undefined}
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Email Address"
                        required
                        className="mt-1 w-full border rounded-lg p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                    {showError("email")}
                    
                    {/* Mobile Number Input */}
                    <input
                        type="tel"
                        name="mobile"
                        disabled={isLoading}
                        aria-describedby={touched.mobile && errors.mobile ? "mobile-error" : undefined}
                        inputMode="numeric"
                        value={formData.mobile}
                        onChange={handleChange}
                        placeholder="10-digit Mobile Number"
                        pattern="[0-9]{10}"
                        required
                        className="mt-1 w-full border rounded-lg p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                    {showError("mobile")}
                    
                    {/* Password Input */}
                    <div className="relative">
                        <input
                            type={passwordVisible ? "text" : "password"}
                            name="password"
                            disabled={isLoading}
                            aria-describedby={touched.password && errors.password ? "password-error" : undefined}
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Password"
                            required
                            className="mt-1 w-full border rounded-lg p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                        <button
                            type="button"
                            onClick={() => setPasswordVisible(!passwordVisible)}
                            className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                        >
                            {passwordVisible ? <HiEyeSlash /> : <HiEye />}
                        </button>
                    </div>
                    {showError("password")}
                    
                    {/* Confirm Password Input */}
                    <div className="relative">
                        <input
                            type={confirmPasswordVisible ? "text" : "password"}
                            name="confirmPassword"
                            disabled={isLoading}
                            aria-describedby={touched.confirmPassword && errors.confirmPassword ? "confirmPassword-error" : undefined}
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="Confirm Password"
                            required
                            className="mt-1 w-full border rounded-lg p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                        <button
                            type="button"
                            onClick={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
                            className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                        >
                            {confirmPasswordVisible ? <HiEyeSlash /> : <HiEye />}
                        </button>
                    </div>
                    {showError("confirmPassword")}

                    
                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isLoading || invalid}
                        className="w-full bg-green-600 text-white font-semibold py-2.5 rounded-lg shadow-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                    >
                        {isLoading ? "Creating Account..." : "Create Account"}
                    </button>
                </form>}
                
                {message?.type === "success" ? (
                    <p className="mt-5 text-center text-xs">
                        <Link to="/login" className="font-semibold text-blue-600 hover:underline">
                            Go to Login
                        </Link>
                    </p>
                ) : (
                    <p className="mt-5 text-center text-xs text-gray-500">
                        Already have an account?{" "}
                        <Link to="/login" className="font-semibold text-blue-600 hover:underline">
                            Login Now
                        </Link>
                    </p>
                )}
            </div>
        </div>
    );
};

export default Register;
