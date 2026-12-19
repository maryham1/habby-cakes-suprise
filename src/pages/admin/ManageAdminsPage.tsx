
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Users,
  UserPlus,
  RefreshCw,
  Mail,
  ShieldCheck,
  CalendarDays,
  Loader2,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  createAdministrator,
  getAdministrators,
  type CreateAdminInput,
} from "../../services/admin.service";

const ManageAdminsPage = () => {
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState<CreateAdminInput>({
    name: "",
    email: "",
    password: "",
  });

  const {
    data: admins = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["administrators"],
    queryFn: getAdministrators,
  });

  const createMutation = useMutation({
    mutationFn: createAdministrator,
    onSuccess: async (response) => {
      setSuccessMessage(
        response.message || "Administrator account created successfully.",
      );
      setFormError("");

      setFormData({
        name: "",
        email: "",
        password: "",
      });

      setModalOpen(false);

      await queryClient.invalidateQueries({
        queryKey: ["administrators"],
      });
    },
    onError: (error: Error) => {
      setFormError(error.message || "Unable to create administrator.");
    },
  });

  const handleInputChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormError("");
  };

  const handleCreateAdmin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSuccessMessage("");
    setFormError("");

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (name.length < 2) {
      setFormError("Name must contain at least 2 characters.");
      return;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8 || password.length > 128) {
      setFormError("Password must be between 8 and 128 characters.");
      return;
    }

    if (
      !/[a-z]/.test(password) ||
      !/[A-Z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[^A-Za-z0-9]/.test(password)
    ) {
      setFormError(
        "Password must include uppercase, lowercase, a number, and a special character.",
      );
      return;
    }

    createMutation.mutate({
      name,
      email,
      password,
    });
  };

  const closeModal = () => {
    if (createMutation.isPending) return;

    setModalOpen(false);
    setFormError("");
    setFormData({
      name: "",
      email: "",
      password: "",
    });
  };

  return (
    <div className="space-y-7">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Users className="text-[#1765D1]" size={25} />
            <h1 className="text-2xl font-bold text-gray-900">
              Manage Admins
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Create and manage administrator accounts for Habby Cakes & Surprise.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSuccessMessage("");
            setFormError("");
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#021C73] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1765D1]"
        >
          <UserPlus size={18} />
          Add Administrator
        </button>
      </div>

      {/* SUCCESS MESSAGE */}
      {successMessage && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <p>{successMessage}</p>
        </div>
      )}

      {/* SUMMARY */}
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Administrators</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {isLoading ? "..." : admins.length}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#1765D1]">
              <Users size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Account Role</p>
              <p className="mt-2 text-xl font-bold text-gray-900">ADMIN</p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
              <ShieldCheck size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* ADMIN LIST */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-900">Administrator Accounts</h2>
            <p className="mt-1 text-sm text-gray-500">
              All accounts with access to the admin panel.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="flex min-h-52 items-center justify-center gap-3 text-sm text-gray-500">
            <Loader2 size={20} className="animate-spin" />
            Loading administrator accounts...
          </div>
        ) : isError ? (
          <div className="flex min-h-52 flex-col items-center justify-center px-5 text-center">
            <AlertCircle size={30} className="text-red-500" />
            <p className="mt-3 font-semibold text-gray-800">
              Unable to load administrators
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {error instanceof Error
                ? error.message
                : "Something went wrong. Please try again."}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-[#021C73] px-4 py-2 text-sm font-medium text-white hover:bg-[#1765D1]"
            >
              Try again
            </button>
          </div>
        ) : admins.length === 0 ? (
          <div className="flex min-h-52 flex-col items-center justify-center px-5 text-center">
            <Users size={34} className="text-gray-300" />
            <p className="mt-3 font-semibold text-gray-800">
              No administrators found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Create an administrator account to get started.
            </p>
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Administrator</th>
                    <th className="px-6 py-4 font-semibold">Email Address</th>
                    <th className="px-6 py-4 font-semibold">Role</th>
                    <th className="px-6 py-4 font-semibold">Date Created</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {admins.map((admin) => (
                    <tr key={admin.id} className="transition hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DCEAFF] font-bold text-[#021C73]">
                            {admin.name?.charAt(0)?.toUpperCase() || "A"}
                          </div>

                          <span className="font-semibold text-gray-800">
                            {admin.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {admin.email}
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1765D1]">
                          <ShieldCheck size={14} />
                          {admin.role}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-500">
                        {admin.createdAt
                          ? new Date(admin.createdAt).toLocaleDateString()
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE CARDS */}
            <div className="divide-y divide-gray-100 md:hidden">
              {admins.map((admin) => (
                <div key={admin.id} className="space-y-3 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCEAFF] font-bold text-[#021C73]">
                      {admin.name?.charAt(0)?.toUpperCase() || "A"}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-900">
                        {admin.name}
                      </p>
                      <p className="truncate text-sm text-gray-500">
                        {admin.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1765D1]">
                      <ShieldCheck size={14} />
                      {admin.role}
                    </span>

                    <span className="flex items-center gap-1.5 text-xs text-gray-500">
                      <CalendarDays size={14} />
                      {admin.createdAt
                        ? new Date(admin.createdAt).toLocaleDateString()
                        : "Date unavailable"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* CREATE ADMIN MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Add Administrator
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Create a new account with admin access.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={createMutation.isPending}
                aria-label="Close modal"
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} noValidate className="space-y-5 p-6">
              {formError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <p>{formError}</p>
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-name"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Full Name
                </label>

                <input
                  id="admin-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter administrator's name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#1765D1] focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter email address"
                    autoComplete="email"
                    required
                    className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#1765D1] focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Temporary Password
                </label>

                <input
                  id="admin-password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={128}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#1765D1] focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-2 text-xs leading-5 text-gray-500">
                  Use at least 8 characters, including uppercase and lowercase
                  letters, a number, and a special character.
                </p>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#021C73]">
                  <ShieldCheck size={18} />
                  Administrator Role
                </div>

                <p className="mt-1 text-sm text-blue-800">
                  This account will be created with the ADMIN role and access
                  to the admin panel.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={createMutation.isPending}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#021C73] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1765D1] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {createMutation.isPending ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <UserPlus size={17} />
                      Create Administrator
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageAdminsPage;
