import { useState } from "react";
import { useFormik } from "formik";
import { Link } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import { FaGoogle, FaEye, FaEyeSlash } from "react-icons/fa";
import controller from "@/services/commonRequest";
import endpoints from "@/services/api";
import registerValidation from "@/validations/registerValidation";

function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const registerFormik = useFormik({
    initialValues: { fullName: "", email: "", password: "", confirmPassword: "", acceptTerms: false },
    validationSchema: registerValidation,
    onSubmit: async (values, actions) => {
      try {
        await controller.post(`${endpoints.users}/register`, {
          email: values.email,
          password: values.password,
          fullName: values.fullName,
        });
        enqueueSnackbar("User registered successfully! Please check your email for verification.", { variant: "success", autoHideDuration: 3000 });
        actions.resetForm();
      } catch (err: any) {
        enqueueSnackbar(err?.response?.data?.message || "Registration failed", { variant: "error", autoHideDuration: 2000 });
      }
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-0 py-8">
      <div className="w-full max-w-md mx-auto">
        {/* Logo & Branding */}
        <div className="mb-8 flex flex-col items-center">
          <img className="w-16 h-16 rounded-full shadow-lg mb-2" src="/src/assets/logo.png" alt="Trevo Logo" />
          <span className="font-extrabold text-3xl text-gray-800 tracking-tight">
            Tre<span className="text-[#2563eb]">vo</span>
          </span>
          <p className="text-sm text-gray-500 mt-1">Your travel companion for life's adventures</p>
        </div>

        <div className="bg-gray-50 rounded-xl shadow-lg p-8 border border-gray-200">
          <h2 className="text-2xl font-extrabold mb-2 text-gray-800">Create account</h2>
          <p className="text-sm text-gray-500 mb-6">Start your travel journey today</p>

          <form onSubmit={registerFormik.handleSubmit} className="space-y-4">
            <input
              type="text"
              name="fullName"
              placeholder="Full name"
              onChange={registerFormik.handleChange}
              onBlur={registerFormik.handleBlur}
              value={registerFormik.values.fullName}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#2563eb] bg-white text-gray-800"
            />
            {registerFormik.errors.fullName && registerFormik.touched.fullName && <div className="text-red-500 text-xs mt-1 text-left">{registerFormik.errors.fullName}</div>}

            <input
              type="email"
              name="email"
              placeholder="Email address"
              onChange={registerFormik.handleChange}
              onBlur={registerFormik.handleBlur}
              value={registerFormik.values.email}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#2563eb] bg-white text-gray-800"
            />
            {registerFormik.errors.email && registerFormik.touched.email && <div className="text-red-500 text-xs mt-1 text-left">{registerFormik.errors.email}</div>}

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                onChange={registerFormik.handleChange}
                onBlur={registerFormik.handleBlur}
                value={registerFormik.values.password}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#2563eb] bg-white text-gray-800"
              />
              <button type="button" className="absolute right-3 top-2.5 text-gray-400 hover:text-[#2563eb]" onClick={() => setShowPassword((prev) => !prev)}>
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {registerFormik.errors.password && registerFormik.touched.password && <div className="text-red-500 text-xs mt-1 text-left">{registerFormik.errors.password}</div>}

            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm password"
                onChange={registerFormik.handleChange}
                onBlur={registerFormik.handleBlur}
                value={registerFormik.values.confirmPassword}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#2563eb] bg-white text-gray-800"
              />
              <button type="button" className="absolute right-3 top-2.5 text-gray-400 hover:text-[#2563eb]" onClick={() => setShowConfirmPassword((prev) => !prev)}>
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {registerFormik.errors.confirmPassword && registerFormik.touched.confirmPassword && <div className="text-red-500 text-xs mt-1 text-left">{registerFormik.errors.confirmPassword}</div>}

            <label className="flex items-start text-sm text-gray-600 mb-4 gap-2">
              <input type="checkbox" name="acceptTerms" checked={registerFormik.values.acceptTerms} onChange={registerFormik.handleChange} className="accent-[#2563eb] mt-1" />
              <span>
                I agree to the <a href="#" className="text-[#2563eb] hover:underline">Terms of Service</a> and <a href="#" className="text-[#2563eb] hover:underline">Privacy Policy</a>
              </span>
            </label>
            {registerFormik.errors.acceptTerms && registerFormik.touched.acceptTerms && <div className="text-red-500 text-xs mt-1 text-left">{registerFormik.errors.acceptTerms}</div>}

            <button type="submit" className="w-full bg-gray-800 hover:bg-gray-700 text-white py-2 rounded-xl font-semibold shadow transition">
              Create Account
            </button>

            <div className="my-4 text-gray-400 text-sm font-medium">OR CONTINUE WITH</div>

            <button
              type="button"
              onClick={() => { window.location.href = `${import.meta.env.VITE_SERVER_URL}/auth/google?mode=login`; }}
              className="w-full flex items-center justify-center gap-2 border border-gray-200 py-2 rounded-xl hover:bg-gray-100 text-gray-700 font-semibold transition"
            >
              <FaGoogle /> Continue with Google
            </button>

            <div className="mt-6 text-sm text-gray-600 text-center">
              Already have an account?{" "}
              <Link to="/" className="text-[#2563eb] font-semibold hover:underline">
                Login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Register;