import { useState, useEffect } from "react";
import { useFormik } from "formik";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import { FaGoogle, FaEye, FaEyeSlash } from "react-icons/fa";
import { useDispatch } from "react-redux";
import { jwtDecode } from "jwt-decode";
import controller from "@/services/commonRequest";
import endpoints from "@/services/api";
import loginValidation from "@/validations/loginValidation";
import { setUser } from "@/features/userSlice";

function Login() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [searchParams] = useSearchParams();
    const [showPassword, setShowPassword] = useState(false);

    const error = searchParams.get("error");
    const message = searchParams.get("message");

    useEffect(() => {
        if (error) {
            enqueueSnackbar(
                "This account has been created with email, please try to login with email",
                { variant: "error", autoHideDuration: 2000 }
            );
        }
    }, [error]);

    useEffect(() => {
        if (message) {
            enqueueSnackbar(message, { variant: "success", autoHideDuration: 2000 });
        }
    }, [message]);

    const loginFormik = useFormik({
        initialValues: { email: "", password: "" },
        validationSchema: loginValidation,
        onSubmit: async (values, actions) => {
            try {
                const response = await controller.post(`${endpoints.users}/login`, values);
                if (response.statusCode === 401 || response.statusCode === 500) {
                    actions.resetForm();
                    enqueueSnackbar(response.message, { variant: "error", autoHideDuration: 2000 });
                    return;
                }
                enqueueSnackbar("User successfully logged in", { variant: "success", autoHideDuration: 2000 });

                if (response.token) {
                    try {
                        const decoded: any = jwtDecode(response.token);
                        dispatch(setUser({ ...decoded, token: response.token }));
                        localStorage.setItem("token", response.token);
                        navigate("/dashboard");
                    } catch {
                        localStorage.setItem("token", response.token);
                        navigate("/dashboard");
                    }
                }
                actions.resetForm();
            } catch {
                enqueueSnackbar("Login failed. Please try again.", { variant: "error", autoHideDuration: 2000 });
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
                    <h2 className="text-2xl font-extrabold mb-2 text-gray-800">Welcome back!</h2>
                    <p className="text-sm text-gray-500 mb-6">Sign in to continue your journey</p>

                    <form onSubmit={loginFormik.handleSubmit} className="space-y-4">
                        <div>
                            <input
                                type="email"
                                name="email"
                                placeholder="Email address"
                                onChange={loginFormik.handleChange}
                                onBlur={loginFormik.handleBlur}
                                value={loginFormik.values.email}
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#2563eb] bg-white text-gray-800"
                            />
                            {loginFormik.errors.email && loginFormik.touched.email && (
                                <div className="text-red-500 text-xs mt-1 text-left">{loginFormik.errors.email}</div>
                            )}
                        </div>

                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Password"
                                onChange={loginFormik.handleChange}
                                onBlur={loginFormik.handleBlur}
                                value={loginFormik.values.password}
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#2563eb] bg-white text-gray-800"
                            />
                            <button
                                type="button"
                                className="absolute right-3 top-2.5 text-gray-400 hover:text-[#2563eb]"
                                onClick={() => setShowPassword((prev) => !prev)}
                                tabIndex={-1}
                            >
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                            {loginFormik.errors.password && loginFormik.touched.password && (
                                <div className="text-red-500 text-xs mt-1 text-left">{loginFormik.errors.password}</div>
                            )}
                        </div>

                        <div className="flex justify-between items-center text-sm mb-2">
                            <label className="flex items-center gap-2">
                                <input type="checkbox" className="accent-[#00B878]" />
                                Remember me
                            </label>
                            <Link to="/auth/forgot-password" className="text-[#2563eb] hover:underline font-medium">
                                Forgot password?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-gray-800 hover:bg-gray-700 text-white py-2 rounded-xl font-semibold shadow transition"
                        >
                            Sign In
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
                            Don't have an account?{" "}
                            <Link to="/auth/register" className="text-[#2563eb] font-semibold hover:underline">
                                Register
                            </Link>

                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Login;