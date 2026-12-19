
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, Mail } from "lucide-react";

import { requestAdminPasswordReset } from "../../services/admin.service";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");

  const mutation = useMutation({
    mutationFn: requestAdminPasswordReset,
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setEmailError("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setEmailError("Please enter your email address.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    mutation.mutate(trimmedEmail);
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
            Forgot Password?
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Enter your administrator email to receive a password reset link.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-7 shadow-xl shadow-blue-900/5 sm:p-9">
          {mutation.isSuccess ? (
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-[#1765D1]">
                <Mail size={26} />
              </div>

              <h2 className="mt-5 text-lg font-bold text-gray-900">
                Check your email
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                If an administrator account exists with that email address,
                a password reset link will be sent shortly. Check your inbox
                and spam folder.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5"
            >
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Administrator email
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setEmailError("");
                    }}
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={
                      emailError ? "emailError" : undefined
                    }
                    className={`w-full rounded-xl border py-3 pl-11 pr-4 text-sm outline-none transition ${
                      emailError
                        ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                        : "border-gray-200 focus:border-[#1765D1] focus:ring-2 focus:ring-blue-100"
                    }`}
                  />
                </div>

                {emailError && (
                  <p
                    id="emailError"
                    role="alert"
                    className="mt-2 text-xs text-red-600"
                  >
                    {emailError}
                  </p>
                )}
              </div>

              {mutation.isError && (
                <p role="alert" className="text-sm text-red-600">
                  {mutation.error.message}
                </p>
              )}

              <button
                type="submit"
                disabled={mutation.isPending}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#021C73] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1765D1] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Send Reset Link"
                )}
              </button>
            </form>
          )}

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

export default ForgotPasswordPage;
