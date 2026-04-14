"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import * as yup from "yup";
import api from "./utils/axiosConfig";

const loginSchema = yup.object().shape({
  email: yup.string().email("Please enter a valid email address").required("Email is required"),
  password: yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
});

const registerSchema = yup.object().shape({
  name: yup.string().min(2, "Name must be at least 2 characters").required("Name is required"),
  email: yup.string().email("Please enter a valid email address").required("Email is required"),
  password: yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  role: yup.string().required(),
});

export default function AuthPage() {
  const router = useRouter();
  
  const [isLogin, setIsLogin] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("employee");
  const [isLoading, setIsLoading] = useState(false);
  const [isOtp, setIsOtp] = useState(false);
  const [otp, setOtp] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (isLogin) {
        await loginSchema.validate({ email, password });
      } else {
        await registerSchema.validate({ name, email, password, role });
      }
    } catch (err) {
      if (err instanceof yup.ValidationError) {
        toast.error(err.message, { style: { background: '#333', color: '#fff' }});
        return;
      }
    }

    setIsLoading(true);
    
    try {
      if (isLogin) {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
        let endpoint = `${API_URL}/user/login`;
        if (role === "admin") {
          endpoint = `${API_URL}/admin/login`;
        }

        const res = await api.post(endpoint.replace(`${API_URL}`, ''), { email, password });
        const data = res.data;

        if (data.success) {
          localStorage.setItem("userRole", data.data.role);
          localStorage.setItem("userName", data.data.name || "");
          localStorage.setItem("token", data.token);
          toast.success("Successfully logged in!", { style: { background: '#333', color: '#fff' }});
          router.push("/" + data.data.role);
        } else {
          toast.error(data.message || "Login failed", { style: { background: '#333', color: '#fff' }});
          if (data.message && data.message.includes("verify your OTP")) {
            setIsOtp(true);
          }
        }
      } else {
        const res = await api.post("/user/register", { name, email, password, role });
        const data = res.data;

        if (data.success) {
          toast.success("Registration successful! Check your email for OTP. ✅", { style: { background: '#333', color: '#fff' }});
          setIsOtp(true);
        } else {
          toast.error(data.message || "Registration failed", { style: { background: '#333', color: '#fff' }});
        }
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred during authentication.", { style: { background: '#333', color: '#fff' }});
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.length < 4) {
      toast.error("Please enter a valid OTP", { style: { background: '#333', color: '#fff' }});
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.post("/user/verify", { email, otp });
      const data = res.data;

      if (data.success || data.message === "Email is already verified") {
        if (data.success) {
          toast.success("Email OTP verified successfully! ✅", { 
            style: { background: '#333', color: '#fff' },
            duration: 3000
          });
        } else {
          toast.success("Email is already verified. You can now login.", { 
            style: { background: '#333', color: '#fff' },
            duration: 3000
          });
        }
        setIsOtp(false);
        setIsLogin(true);
        setPassword("");
        setOtp("");
      } else {
        toast.error(data.message || "Verification failed", { style: { background: '#333', color: '#fff' }});
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred during verification.", { style: { background: '#333', color: '#fff' }});
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setPassword("");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="glass-panel w-full max-w-md p-10 animate-fade-in">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary/15 rounded-full flex items-center justify-center mx-auto mb-5 text-primary shadow-[0_0_20px_rgba(139,92,246,0.3)]">
            {isOtp ? (
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : isLogin ? (
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            ) : (
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            )}
          </div>
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
            {isOtp ? "Verify Email" : isLogin ? "Login" : "Register"}
          </h1>
          <p className="text-zinc-400">
            {isOtp ? `Enter 4-digit code sent to ${email}` : isLogin ? "Please sign in to continue" : "Create a new account"}
          </p>
        </div>

        {isOtp ? (
          <form onSubmit={handleVerifyOtp} className="flex flex-col gap-6">
            <div>
              <label className="input-label" htmlFor="otp">One-Time Password (OTP)</label>
              <input
                id="otp"
                type="text"
                placeholder="4-digit code"
                maxLength={4}
                className="input-field text-center text-2xl tracking-[1em]"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="btn-primary flex justify-center items-center h-12"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full spin-slow"></div>
              ) : "Verify & Continue"}
            </button>
            <button 
              type="button"
              onClick={() => {
                setIsOtp(false);
                setIsLogin(true);
              }}
              className="text-zinc-500 hover:text-white transition-colors text-sm font-medium"
            >
              ← Back to login
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {!isLogin && (
            <div className="animate-fade-in">
              <label className="input-label" htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                placeholder="Full Name"
                className="input-field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={!isLogin}
              />
            </div>
          )}

          <div>
            <label className="input-label" htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="example@email.com"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="input-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="input-label" htmlFor="role">Select Role</label>
            <select
              id="role"
              className="input-field appearance-none"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="employee">Employee</option>
            </select>
          </div>

          <button
            type="submit"
            className="btn-primary mt-4 flex justify-center items-center h-12"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full spin-slow"></div>
            ) : isLogin ? "Login" : "Register"}
          </button>
          </form>
        )}

        {!isOtp && (
          <p className="text-zinc-500 text-sm text-center mt-6">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button 
              type="button" 
              onClick={toggleMode} 
              className="text-primary hover:text-primary/80 transition-colors font-medium cursor-pointer"
            >
              {isLogin ? "Register Here" : "Sign In"}
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
