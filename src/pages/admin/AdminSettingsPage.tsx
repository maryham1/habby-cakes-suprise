
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Loader2,
  Save,
  Truck,
  Info,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

import {
  getAdminSettings,
  updateAdminSettings,
} from "../../services/settings.service";

import { changeAdminPassword } from "../../services/admin.service";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

type PasswordField =
  | "currentPassword"
  | "newPassword"
  | "confirmPassword";

type PasswordErrors = Partial<Record<PasswordField, string>>;

const AdminSettingsPage = () => {
  const queryClient = useQueryClient();

  // Delivery fee state
  const [deliveryFee, setDeliveryFee] = useState("1500");
  const [deliveryFeeError, setDeliveryFeeError] = useState("");
  const [message, setMessage] = useState("");

  // Password state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordErrors, setPasswordErrors] = useState<PasswordErrors>({});
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");

  // Fetch store settings
  const settingsQuery = useQuery({
    queryKey: ["admin-settings"],
    queryFn: getAdminSettings,
  });

  useEffect(() => {
    if (settingsQuery.data) {
      setDeliveryFee(String(settingsQuery.data.data.deliveryFee));
    }
  }, [settingsQuery.data]);

  // Update delivery fee
  const updateMutation = useMutation({
    mutationFn: updateAdminSettings,

    onSuccess: async (response) => {
      setDeliveryFee(String(response.data.deliveryFee));
      setDeliveryFeeError("");
      setMessage("Delivery fee updated successfully.");

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-settings"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["public-delivery-fee"],
        }),
      ]);
    },

    onError: (error: Error) => {
      setMessage(error.message || "Unable to update delivery fee.");
    },
  });

  // Change admin password
  const passwordMutation = useMutation({
    mutationFn: changeAdminPassword,

    onSuccess: (response) => {
      setPasswordMessage(
        response.message || "Password changed successfully.",
      );

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setPasswordErrors({});
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    },

    onError: (error: Error) => {
      setPasswordMessage(
        error.message || "Unable to change your password.",
      );
    },
  });

  // Delivery fee submission
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setMessage("");
    setDeliveryFeeError("");

    const amount = Number(deliveryFee);

    if (deliveryFee.trim() === "") {
      setDeliveryFeeError("Please enter a delivery fee.");
      return;
    }

    if (
      !Number.isSafeInteger(amount) ||
      amount < 0 ||
      amount > 1_000_000
    ) {
      setDeliveryFeeError(
        "Enter a whole amount between ₦0 and ₦1,000,000.",
      );
      return;
    }

    updateMutation.mutate(amount);
  };

  // Update individual password fields
  const handlePasswordChange = (
    field: PasswordField,
    value: string,
  ) => {
    setPasswordForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setPasswordErrors((previous) => ({
      ...previous,
      [field]: "",
    }));

    setPasswordMessage("");
  };

  // Password submission
  const handlePasswordSubmit = (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setPasswordMessage("");

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = passwordForm;

    const errors: PasswordErrors = {};

    if (!currentPassword.trim()) {
      errors.currentPassword = "Please enter your current password.";
    }

    if (!newPassword) {
      errors.newPassword = "Please enter a new password.";
    } else if (
      newPassword.length < 8 ||
      newPassword.length > 128
    ) {
      errors.newPassword =
        "Password must contain between 8 and 128 characters.";
    } else if (!/[A-Z]/.test(newPassword)) {
      errors.newPassword =
        "Password must contain at least one uppercase letter.";
    } else if (!/[a-z]/.test(newPassword)) {
      errors.newPassword =
        "Password must contain at least one lowercase letter.";
    } else if (!/[0-9]/.test(newPassword)) {
      errors.newPassword =
        "Password must contain at least one number.";
    } else if (!/[^A-Za-z0-9]/.test(newPassword)) {
      errors.newPassword =
        "Password must contain at least one special character.";
    } else if (currentPassword === newPassword) {
      errors.newPassword =
        "Your new password must be different from your current password.";
    }

    if (!confirmPassword) {
      errors.confirmPassword =
        "Please confirm your new password.";
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = "Your passwords do not match.";
    }

    setPasswordErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    passwordMutation.mutate({
      currentPassword,
      newPassword,
    });
  };

  // Loading state
  if (settingsQuery.isPending) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="animate-spin text-[#1765D1]" size={30} />
      </div>
    );
  }

  // Error state
  if (settingsQuery.isError) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-6">
        <h2 className="font-semibold text-gray-900">
          Unable to load store settings
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          {settingsQuery.error.message}
        </p>

        <button
          onClick={() => settingsQuery.refetch()}
          className="mt-4 rounded-lg bg-[#021C73] px-4 py-2 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  const inputClass = (hasError: boolean) =>
    `w-full rounded-xl border py-3 pl-11 pr-12 text-sm outline-none transition ${
      hasError
        ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100"
        : "border-gray-200 focus:border-[#1765D1] focus:ring-2 focus:ring-blue-100"
    }`;

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Store Settings
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage your store's delivery charges and account security.
        </p>
      </div>

      {/* DELIVERY FEE SETTINGS */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center gap-4 border-b border-gray-100 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#1765D1]">
            <Truck size={24} />
          </div>

          <div>
            <h2 className="font-bold text-gray-900">
              Delivery Fee
            </h2>

            <p className="text-sm text-gray-500">
              Set the delivery charge customers pay per order.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-6 p-6"
        >
          <div>
            <label
              htmlFor="deliveryFee"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Delivery fee (₦)
            </label>

            <div className="relative max-w-md">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-gray-500">
                ₦
              </span>

              <input
                id="deliveryFee"
                type="text"
                inputMode="numeric"
                value={deliveryFee}
                onChange={(event) => {
                  setDeliveryFee(event.target.value);
                  setDeliveryFeeError("");
                  setMessage("");
                }}
                aria-invalid={Boolean(deliveryFeeError)}
                aria-describedby={
                  deliveryFeeError ? "deliveryFeeError" : undefined
                }
                className={`w-full rounded-xl border py-3 pl-10 pr-4 outline-none transition ${
                  deliveryFeeError
                    ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    : "border-gray-200 focus:border-[#1765D1] focus:ring-2 focus:ring-blue-100"
                }`}
                placeholder="Enter delivery fee"
              />
            </div>

            {deliveryFeeError && (
              <p
                id="deliveryFeeError"
                className="mt-2 text-xs text-red-600"
                role="alert"
              >
                {deliveryFeeError}
              </p>
            )}

            <p className="mt-2 text-xs text-gray-500">
              Enter a whole amount in naira. You can set ₦0 for free delivery.
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 p-4">
            <div className="flex items-start gap-3">
              <Info
                className="mt-0.5 shrink-0 text-[#1765D1]"
                size={19}
              />

              <div>
                <p className="text-sm font-semibold text-[#021C73]">
                  Current delivery fee
                </p>

                <p className="mt-1 text-xl font-bold text-[#021C73]">
                  {formatCurrency(settingsQuery.data.data.deliveryFee)}
                </p>

                <p className="mt-1 text-xs leading-5 text-blue-800">
                  Changes apply to new orders only. Orders already placed
                  will keep their original delivery fee.
                </p>
              </div>
            </div>
          </div>

          {message && (
            <p
              role="status"
              className={`text-sm ${
                updateMutation.isError
                  ? "text-red-600"
                  : "text-green-700"
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#021C73] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1765D1] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updateMutation.isPending ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Changes
              </>
            )}
          </button>
        </form>
      </section>

      {/* CHANGE PASSWORD SETTINGS */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center gap-4 border-b border-gray-100 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#1765D1]">
            <ShieldCheck size={24} />
          </div>

          <div>
            <h2 className="font-bold text-gray-900">
              Change Password
            </h2>

            <p className="text-sm text-gray-500">
              Update your administrator account password.
            </p>
          </div>
        </div>

        <form
          onSubmit={handlePasswordSubmit}
          noValidate
          className="space-y-5 p-6"
        >
          {/* Current password */}
          <div>
            <label
              htmlFor="currentPassword"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Current password
            </label>

            <div className="relative max-w-md">
              <LockKeyhole
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                id="currentPassword"
                type={showCurrentPassword ? "text" : "password"}
                autoComplete="current-password"
                value={passwordForm.currentPassword}
                onChange={(event) =>
                  handlePasswordChange(
                    "currentPassword",
                    event.target.value,
                  )
                }
                aria-invalid={Boolean(passwordErrors.currentPassword)}
                aria-describedby={
                  passwordErrors.currentPassword
                    ? "currentPasswordError"
                    : undefined
                }
                placeholder="Enter current password"
                className={inputClass(
                  Boolean(passwordErrors.currentPassword),
                )}
              />

              <button
                type="button"
                onClick={() =>
                  setShowCurrentPassword((previous) => !previous)
                }
                aria-label={
                  showCurrentPassword ? "Hide password" : "Show password"
                }
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
              >
                {showCurrentPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            {passwordErrors.currentPassword && (
              <p
                id="currentPasswordError"
                className="mt-2 text-xs text-red-600"
                role="alert"
              >
                {passwordErrors.currentPassword}
              </p>
            )}
          </div>

          {/* New password */}
          <div>
            <label
              htmlFor="newPassword"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              New password
            </label>

            <div className="relative max-w-md">
              <LockKeyhole
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                id="newPassword"
                type={showNewPassword ? "text" : "password"}
                autoComplete="new-password"
                value={passwordForm.newPassword}
                onChange={(event) =>
                  handlePasswordChange(
                    "newPassword",
                    event.target.value,
                  )
                }
                aria-invalid={Boolean(passwordErrors.newPassword)}
                aria-describedby={
                  passwordErrors.newPassword
                    ? "newPasswordError"
                    : undefined
                }
                placeholder="Enter new password"
                className={inputClass(
                  Boolean(passwordErrors.newPassword),
                )}
              />

              <button
                type="button"
                onClick={() =>
                  setShowNewPassword((previous) => !previous)
                }
                aria-label={
                  showNewPassword ? "Hide password" : "Show password"
                }
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
              >
                {showNewPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            {passwordErrors.newPassword && (
              <p
                id="newPasswordError"
                className="mt-2 text-xs text-red-600"
                role="alert"
              >
                {passwordErrors.newPassword}
              </p>
            )}
          </div>

          {/* Confirm password */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Confirm new password
            </label>

            <div className="relative max-w-md">
              <LockKeyhole
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                value={passwordForm.confirmPassword}
                onChange={(event) =>
                  handlePasswordChange(
                    "confirmPassword",
                    event.target.value,
                  )
                }
                aria-invalid={Boolean(passwordErrors.confirmPassword)}
                aria-describedby={
                  passwordErrors.confirmPassword
                    ? "confirmPasswordError"
                    : undefined
                }
                placeholder="Confirm new password"
                className={inputClass(
                  Boolean(passwordErrors.confirmPassword),
                )}
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((previous) => !previous)
                }
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            {passwordErrors.confirmPassword && (
              <p
                id="confirmPasswordError"
                className="mt-2 text-xs text-red-600"
                role="alert"
              >
                {passwordErrors.confirmPassword}
              </p>
            )}
          </div>

          {/* Password requirements */}
          <div className="max-w-md rounded-xl bg-blue-50 p-4">
            <p className="mb-2 text-sm font-semibold text-[#021C73]">
              Password requirements
            </p>

            <ul className="space-y-1 text-xs leading-5 text-blue-800">
              <li>• At least 8 characters (maximum 128).</li>
              <li>• At least one uppercase letter.</li>
              <li>• At least one lowercase letter.</li>
              <li>• At least one number.</li>
              <li>• At least one special character.</li>
            </ul>
          </div>

          {/* Server feedback */}
          {passwordMessage && (
            <p
              role="status"
              aria-live="polite"
              className={`text-sm ${
                passwordMutation.isError
                  ? "text-red-600"
                  : "text-green-700"
              }`}
            >
              {passwordMessage}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={passwordMutation.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#021C73] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1765D1] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {passwordMutation.isPending ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Updating password...
              </>
            ) : (
              <>
                <LockKeyhole size={18} />
                Update Password
              </>
            )}
          </button>
        </form>
      </section>
    </div>
  );
};

export default AdminSettingsPage;
