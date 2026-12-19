
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Loader2,
} from "lucide-react";

import { resetAdminPassword } from "../../services/admin.service";

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token") || "";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [tokenError, setTokenError] = useState("");

  const mutation = useMutation({
    mutationFn: () => resetAdminPassword(token, password),

    onSuccess: () => {
      navigate("/admin/login", {
        replace: true,
        state: {
          passwordReset: true,
        },
      });
    },
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setPasswordError("");
    setConfirmPasswordError("");
    setTokenError("");

    if (!token) {
      setTokenError("This password reset link is invalid.");
      return;
    }

    if (!password) {
      setPasswordError("Please enter your new password.");
      return;
    }

    if (password.length < 8 || password.length > 128) {
      setPasswordError(
        "Password must contain between 8 and 128 characters.",
      );
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setPasswordError(
        "Password must contain at least one uppercase letter.",
      );
      return;
    }

    if (!/[a-z]/.test(password)) {
      setPasswordError(
        "Password must contain at least one lowercase letter.",
      );
      return;
    }

    if (!/[0-9]/.test(password)) {
      setPasswordError(
        "Password must contain at least one number.",
      );
      return;
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
      setPasswordError(
        "Password must contain at least one special character.",
      );
      return;
    }

    if (!confirmPassword) {
      setConfirmPasswordError("Please confirm your new password.");
      return;
    }

    if (password !== confirmPassword) {
      setConfirmPasswordError("Your passwords do not match.");
      return;
    }

    mutation.mutate();
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#EFF5FF] px-5 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/">
            <img
              src="/images/logo.png"
              alt="Habby Cakes & Surprise"
              className="mx-auto h-20 w-20 object-contain"
            />
          </Link>

          <h1 className="mt-5 text-2xl font-bold text-[#021C73]">
            Reset Password
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Create a new password for your administrator account.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-7 shadow-xl shadow-blue-900/5 sm:p-9">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
          >
            {/* New password */}
            <div>
              <label
                htmlFor="new-password"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                New password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setPasswordError("");
                  }}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={
                    passwordError ? "passwordError" : undefined
                  }
                  placeholder="Enter new password"
                  className={`w-full rounded-xl border py-3 pl-11 pr-12 text-sm outline-none transition ${
                    passwordError
                      ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                      : "border-gray-200 focus:border-[#1765D1] focus:ring-2 focus:ring-blue-100"
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {passwordError && (
                <p
                  id="passwordError"
                  role="alert"
                  className="mt-2 text-xs text-red-600"
                >
                  {passwordError}
                </p>
              )}
            </div>

            {/* Confirm password */}
            <div>
              <label
                htmlFor="confirm-password"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Confirm new password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    setConfirmPasswordError("");
                  }}
                  aria-invalid={Boolean(confirmPasswordError)}
                  aria-describedby={
                    confirmPasswordError
                      ? "confirmPasswordError"
                      : undefined
                  }
                  placeholder="Confirm new password"
                  className={`w-full rounded-xl border py-3 pl-11 pr-12 text-sm outline-none transition ${
                    confirmPasswordError
                      ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                      : "border-gray-200 focus:border-[#1765D1] focus:ring-2 focus:ring-blue-100"
                  }`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((value) => !value)
                  }
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label={
                    showConfirmPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {confirmPasswordError && (
                <p
                  id="confirmPasswordError"
                  role="alert"
                  className="mt-2 text-xs text-red-600"
                >
                  {confirmPasswordError}
                </p>
              )}
            </div>

            {/* Password requirements */}
            <div className="rounded-xl bg-blue-50 p-4 text-sm leading-6 text-blue-900">
              <p className="mb-1 font-semibold">
                Password requirements
              </p>

              <ul className="space-y-1 text-xs">
                <li>• At least 8 characters (maximum 128).</li>
                <li>• At least one uppercase letter.</li>
                <li>• At least one lowercase letter.</li>
                <li>• At least one number.</li>
                <li>• At least one special character.</li>
              </ul>
            </div>

            {/* Token and server errors */}
            {tokenError && (
              <p role="alert" className="text-sm text-red-600">
                {tokenError}
              </p>
            )}

            {mutation.isError && (
              <p role="alert" className="text-sm text-red-600">
                {mutation.error.message}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={mutation.isPending}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#021C73] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1765D1] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Resetting password...
                </>
              ) : (
                "Reset Password"
              )}
            </button>
          </form>

          <Link
            to="/admin/login"
            className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-[#1765D1] hover:text-[#021C73]"
          >
            <ArrowLeft size={16} />
            Back to login
          </Link>
        </div>
      </div>
    </main>
  );
};

export default ResetPasswordPage;
