import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useParams, useNavigate } from "react-router-dom";
import { enqueueSnackbar } from "notistack";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      enqueueSnackbar("Passwords do not match", { variant: "error" });
      return;
    }

    try {
      setLoading(true);
      // burada backend API çağırışı olacaq (axios.post("/auth/reset-password", { token, password }))
      setTimeout(() => {
        enqueueSnackbar("Password reset successfully!", { variant: "success" });
        navigate("/");
      }, 1500);
    } catch (error) {
      enqueueSnackbar("Something went wrong", { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-300 via-teal-300 to-blue-400">
      <Card className="w-full max-w-md shadow-2xl rounded-2xl border-none bg-white/90 backdrop-blur-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center text-teal-700">
            🔑 Reset Password
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              type="password"
              placeholder="New Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-xl border-teal-400 focus:ring-2 focus:ring-teal-500"
            />
            <Input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="rounded-xl border-teal-400 focus:ring-2 focus:ring-teal-500"
            />
            <Button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-gradient-to-r from-green-500 to-teal-500 text-white font-semibold shadow-md hover:shadow-lg transition-all duration-300"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/")}
              className="rounded-xl border-teal-500 text-teal-600 hover:bg-teal-50"
            >
              ← Back to Login
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResetPassword;
