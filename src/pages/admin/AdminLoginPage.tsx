
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  CheckCircle2,
} from "lucide-react";

import {
  loginAdmin,
  type AdminLoginInput,
} from "../../services/admin.service";

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState<AdminLoginInput>({
    email: "",
    password: "",
  });

  const passwordReset = (
    location.state as { passwordReset?: boolean } | null
  )?.passwordReset;

  const loginMutation = useMutation({
    mutationFn: loginAdmin,

    onSuccess: (admin) => {
      queryClient.setQueryData(["admin", "profile"], admin);
      navigate("/admin", { replace: true });
    },
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    loginMutation.mutate({
      email: form.email.trim(),
      password: form.password,
    });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#EFF5FF] px-5 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-block">
            <img
              src="/images/logo.png"
              alt="Habby Cakes & Surprise"
              className="mx-auto h-20 w-20 object-contain"
            />
          </Link>

          <h1 className="mt-5 text-2xl font-bold text-[#021C73]">
            Admin Portal
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Sign in to manage your store.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-7 shadow-xl shadow-blue-900/5 sm:p-9">
          <h2 className="text-xl font-semibold text-gray-900">
            Welcome back
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Enter your administrator credentials.
          </p>

          {passwordReset && (
            <div
              role="status"
              className="mt-5 flex items-start gap-3 rounded-xl border border-green-100 bg-green-50 p-4"
            >
              <CheckCircle2
                size={20}
                className="mt-0.5 shrink-0 text-green-600"
              />

              <p className="text-sm leading-6 text-green-700">
                Your password has been reset successfully. You can now sign
                in using your new password.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="username"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      email: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#1765D1] focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700"
                >
                  Password
                </label>

                <Link
                  to="/admin/forgot-password"
                  className="text-xs font-semibold text-[#1765D1] transition hover:text-[#021C73]"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      password: event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-12 text-sm outline-none transition focus:border-[#1765D1] focus:ring-2 focus:ring-blue-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {loginMutation.isError && (
              <div
                role="alert"
                className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {loginMutation.error.message ||
                  "Login failed. Please check your credentials."}
              </div>
            )}

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full rounded-xl bg-[#021C73] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1765D1] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loginMutation.isPending ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>

        <p className="mt-7 text-center text-xs text-gray-500">
          Protected administration area · Habby Cakes & Surprise
        </p>
      </div>
    </main>
  );
};

export default AdminLoginPage;
