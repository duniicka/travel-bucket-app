import { useState, useEffect, useMemo } from "react";
import { useFormik } from "formik";
import { useNavigate, useParams } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import { jwtDecode } from "jwt-decode";
import controller from "@/services/commonRequest";
import endpoints from "@/services/api";
import forgotPasswordValidationSchema from "@/validations/forgotPasswordValidation";
import resetPasswordValidationSchema from "@/validations/resetPasswordValidation";

type ResetToken = {
  email: string;
  id: string;
  iat?: number;
  exp?: number;
};

const PasswordRecovery = () => {
  const navigate = useNavigate();
  const { token } = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(token ? "reset" : "request"); // step: "request" or "reset"

  // Decode reset token
  const { decoded, hasError, isExpired } = useMemo(() => {
    if (!token) return { decoded: null, hasError: false, isExpired: false };
    try {
      const d = jwtDecode<ResetToken>(token);
      const expired = d.exp ? d.exp * 1000 < Date.now() : false;
      return { decoded: d, hasError: false, isExpired: expired };
    } catch {
      return { decoded: null, hasError: true, isExpired: false };
    }
  }, [token]);

  useEffect(() => {
    if (step === "reset" && (hasError || isExpired)) {
      enqueueSnackbar(
        isExpired ? "Your reset link has expired." : "Invalid reset link.",
        { variant: "error", autoHideDuration: 2500 }
      );
      navigate("/", { replace: true });
    }
  }, [step, hasError, isExpired, navigate]);

  // FORGOT PASSWORD FORM
  const forgotFormik = useFormik({
    initialValues: { email: "" },
    validationSchema: forgotPasswordValidationSchema,
    onSubmit: async (values, actions) => {
      setIsLoading(true);
      try {
        await controller.post(`${endpoints.users}/forgot-password`, { email: values.email });
        enqueueSnackbar("Reset link sent to your email!", { variant: "success" });
        actions.resetForm();
      } catch (err: any) {
        enqueueSnackbar(err?.response?.data?.message || "Something went wrong", { variant: "error" });
      } finally {
        setIsLoading(false);
      }
    },
  });

  // RESET PASSWORD FORM
  const resetFormik = useFormik({
    initialValues: { newPassword: "", confirmNewPassword: "" },
    validationSchema: resetPasswordValidationSchema,
    onSubmit: async (values, actions) => {
      setIsLoading(true);
      try {
        await controller.post(`${endpoints.users}/reset-password`, {
          email: decoded?.email,
          newPassword: values.newPassword,
        });
        enqueueSnackbar("Password reset successful!", { variant: "success" });
        actions.resetForm();
        navigate("/", { replace: true });
      } catch (err: any) {
        enqueueSnackbar(err?.response?.data?.message || "Could not reset password.", { variant: "error" });
      } finally {
        setIsLoading(false);
      }
    },
  });

  const isDisabled =
    isLoading ||
    ((step === "request" ? forgotFormik : resetFormik).isSubmitting) ||
    !((step === "request" ? forgotFormik : resetFormik).dirty) ||
    Object.keys((step === "request" ? forgotFormik : resetFormik).errors).length > 0;

  // New modern UI
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md p-6 bg-white rounded-xl shadow-lg border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-800 mb-4 text-center">
          {step === "request" ? "Recover Password" : "Reset Password"}
        </h1>

        {step === "request" ? (
          <form onSubmit={forgotFormik.handleSubmit} className="flex flex-col gap-4">
            <label className="text-gray-700 font-medium">Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={forgotFormik.values.email}
              onChange={forgotFormik.handleChange}
              onBlur={forgotFormik.handleBlur}
              className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-green-300"
              required
            />
            {forgotFormik.errors.email && forgotFormik.touched.email && (
              <div className="text-red-500 text-sm">{forgotFormik.errors.email}</div>
            )}

            <button
              type="submit"
              disabled={isDisabled}
              className={`bg-green-500 text-white py-2 rounded-lg font-semibold transition ${
                isDisabled ? "opacity-60 cursor-not-allowed" : "hover:bg-green-600"
              }`}
            >
              {isLoading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        ) : (
          <form onSubmit={resetFormik.handleSubmit} className="flex flex-col gap-4">
            <label className="text-gray-700 font-medium">New Password</label>
            <input
              type="password"
              name="newPassword"
              placeholder="••••••••"
              value={resetFormik.values.newPassword}
              onChange={resetFormik.handleChange}
              onBlur={resetFormik.handleBlur}
              className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-green-300"
              required
            />
            {resetFormik.errors.newPassword && resetFormik.touched.newPassword && (
              <div className="text-red-500 text-sm">{resetFormik.errors.newPassword}</div>
            )}

            <label className="text-gray-700 font-medium">Confirm Password</label>
            <input
              type="password"
              name="confirmNewPassword"
              placeholder="••••••••"
              value={resetFormik.values.confirmNewPassword}
              onChange={resetFormik.handleChange}
              onBlur={resetFormik.handleBlur}
              className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-green-300"
              required
            />
            {resetFormik.errors.confirmNewPassword && resetFormik.touched.confirmNewPassword && (
              <div className="text-red-500 text-sm">{resetFormik.errors.confirmNewPassword}</div>
            )}

            <button
              type="submit"
              disabled={isDisabled}
              className={`bg-green-500 text-white py-2 rounded-lg font-semibold transition ${
                isDisabled ? "opacity-60 cursor-not-allowed" : "hover:bg-green-600"
              }`}
            >
              {isLoading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}

        <button
          onClick={() => navigate("/")}
          className="mt-4 text-center text-gray-600 hover:underline"
        >
          Back to Sign In
        </button>
      </div>
    </div>
  );
};

export default PasswordRecovery;