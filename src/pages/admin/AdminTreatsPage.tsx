
import { useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Package,
  CheckCircle2,
  AlertTriangle,
  X,
  LoaderCircle,
} from "lucide-react";

import {
  createTreat,
  deleteTreat,
  getAdminTreats,
  updateTreat,
  updateTreatAvailability,
} from "../../services/treat.service";

import ImageUploadField from "../../component/admin/ImageUploadField";

import {
  GIFT_SUBCATEGORIES,
  TREAT_CATEGORIES,
} from "../../types/treat";

import type {
  GiftSubcategory,
  Treat,
  TreatCategory,
  TreatInput,
} from "../../types/treat";

type FormField =
  | "name"
  | "description"
  | "price"
  | "stock"
  | "category"
  | "subcategory"
  | "image";

type FormErrors = Partial<Record<FormField, string>>;

type StatusFilter = "all" | "active" | "inactive" | "outOfStock";

const initialForm: TreatInput = {
  name: "",
  description: "",
  price: 0,
  category: "CAKES",
  subcategory: null,
  image: "",
  stock: 0,
  isActive: true,
};

const formatPrice = (amount: number) =>
  `₦${amount.toLocaleString("en-NG")}`;

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";

const errorClass = "mt-1.5 text-xs font-medium text-red-600";

function getCategoryValue(value: string): TreatCategory {
  const match = TREAT_CATEGORIES.find(
    (item) =>
      item.value === value ||
      item.label.toLowerCase() === value.toLowerCase(),
  );

  return match?.value ?? "CAKES";
}

function getSubcategoryValue(
  value?: string | null,
): GiftSubcategory | null {
  if (!value) return null;

  const match = GIFT_SUBCATEGORIES.find(
    (item) =>
      item.value === value ||
      item.label.toLowerCase() === value.toLowerCase(),
  );

  return match?.value ?? null;
}

export default function AdminTreatsPage() {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [showForm, setShowForm] = useState(false);
  const [editingTreat, setEditingTreat] = useState<Treat | null>(null);

  const [form, setForm] = useState<TreatInput>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");

  const [treatToDelete, setTreatToDelete] = useState<Treat | null>(null);
  const [deleteError, setDeleteError] = useState("");

  // Fetch all admin treats for accurate statistics and local filtering.
  const treatStatisticsQuery = useQuery({
    queryKey: ["admin", "treats", "statistics"],
    queryFn: async () => {
      const firstPage = await getAdminTreats({
        page: 1,
        limit: 100,
        search: "",
        category: "",
      });

      const remainingPages = await Promise.all(
        Array.from(
          {
            length: Math.max(
              0,
              firstPage.pagination.totalPages - 1,
            ),
          },
          (_, index) =>
            getAdminTreats({
              page: index + 2,
              limit: 100,
              search: "",
              category: "",
            }),
        ),
      );

      const allTreats = [
        ...firstPage.data,
        ...remainingPages.flatMap((result) => result.data),
      ];

      return {
        treats: allTreats,
        total: firstPage.pagination.total,
        active: allTreats.filter((treat) => treat.isActive).length,
        inactive: allTreats.filter((treat) => !treat.isActive).length,
        outOfStock: allTreats.filter((treat) => treat.stock === 0).length,
      };
    },
  });

  const refreshTreats = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["admin", "treats"],
      }),
      queryClient.invalidateQueries({
        queryKey: ["admin", "dashboard"],
      }),
      queryClient.invalidateQueries({
        queryKey: ["treats"],
      }),
    ]);
  };

  const createMutation = useMutation({
    mutationFn: createTreat,
    onSuccess: async () => {
      await refreshTreats();
      closeForm();
    },
    onError: (error: Error) => {
      setSubmitError(error.message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: Partial<TreatInput>;
    }) => updateTreat(id, input),
    onSuccess: async () => {
      await refreshTreats();
      closeForm();
    },
    onError: (error: Error) => {
      setSubmitError(error.message);
    },
  });

  const availabilityMutation = useMutation({
    mutationFn: ({
      id,
      isActive,
    }: {
      id: string;
      isActive: boolean;
    }) => updateTreatAvailability(id, isActive),
    onSuccess: refreshTreats,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTreat,
    onSuccess: async () => {
      await refreshTreats();
      setTreatToDelete(null);
      setDeleteError("");
    },
    onError: (error: Error) => {
      setDeleteError(error.message);
    },
  });

  const isSaving =
    createMutation.isPending || updateMutation.isPending;

  function closeForm() {
    setShowForm(false);
    setEditingTreat(null);
    setForm(initialForm);
    setErrors({});
    setSubmitError("");
  }

  function openCreateForm() {
    setEditingTreat(null);
    setForm(initialForm);
    setErrors({});
    setSubmitError("");
    setShowForm(true);
  }

  function openEditForm(treat: Treat) {
    setEditingTreat(treat);

    setForm({
      name: treat.name,
      description: treat.description,
      price: treat.price,
      category: getCategoryValue(treat.category),
      subcategory: getSubcategoryValue(treat.subcategory),
      image: treat.image,
      stock: treat.stock,
      isActive: treat.isActive,
    });

    setErrors({});
    setSubmitError("");
    setShowForm(true);
  }

  function updateField<K extends keyof TreatInput>(
    field: K,
    value: TreatInput[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));

    setSubmitError("");
  }

  function handleCategoryChange(value: TreatCategory) {
    setForm((current) => ({
      ...current,
      category: value,
      subcategory:
        value === "GIFT_ITEMS" ? current.subcategory : null,
    }));

    setErrors((current) => ({
      ...current,
      category: undefined,
      subcategory: undefined,
    }));
  }

  function validateForm(): boolean {
    const nextErrors: FormErrors = {};

    if (form.name.trim().length < 2) {
      nextErrors.name =
        "Product name must contain at least 2 characters.";
    } else if (form.name.trim().length > 100) {
      nextErrors.name =
        "Product name cannot exceed 100 characters.";
    }

    if (form.description.trim().length < 5) {
      nextErrors.description =
        "Description must contain at least 5 characters.";
    } else if (form.description.trim().length > 1000) {
      nextErrors.description =
        "Description cannot exceed 1000 characters.";
    }

    if (!Number.isInteger(form.price) || form.price <= 0) {
      nextErrors.price =
        "Enter a valid price in whole naira.";
    }

    if (!Number.isInteger(form.stock) || form.stock < 0) {
      nextErrors.stock =
        "Stock must be a whole number and cannot be negative.";
    }

    if (!form.image.trim()) {
      nextErrors.image =
        "Please choose a product image.";
    }

    if (
      form.category === "GIFT_ITEMS" &&
      !form.subcategory
    ) {
      nextErrors.subcategory =
        "Please select a gift subcategory.";
    }

    setErrors(nextErrors);

    const firstError = Object.keys(nextErrors)[0] as
      | FormField
      | undefined;

    if (firstError) {
      document.getElementById(`treat-${firstError}`)?.focus();
    }

    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setSubmitError("");

    if (!validateForm()) return;

    const payload: TreatInput = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      subcategory:
        form.category === "GIFT_ITEMS"
          ? form.subcategory
          : null,
    };

    if (editingTreat) {
      updateMutation.mutate({
        id: editingTreat.id,
        input: payload,
      });
    } else {
      createMutation.mutate(payload);
    }
  }

  function handleDelete(treat: Treat) {
    setDeleteError("");
    setTreatToDelete(treat);
  }

  function closeDeleteModal() {
    if (deleteMutation.isPending) return;

    setTreatToDelete(null);
    setDeleteError("");
  }

  function confirmDelete() {
    if (!treatToDelete) return;

    setDeleteError("");
    deleteMutation.mutate(treatToDelete.id);
  }

  // Apply status, category and search filters to the complete product list.
  const allTreats = treatStatisticsQuery.data?.treats ?? [];

  const filteredTreats = allTreats.filter((treat) => {
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && treat.isActive) ||
      (statusFilter === "inactive" && !treat.isActive) ||
      (statusFilter === "outOfStock" && treat.stock === 0);

    const matchesCategory =
      !category || getCategoryValue(treat.category) === category;

    const normalizedSearch = search.trim().toLowerCase();

    const matchesSearch =
      !normalizedSearch ||
      treat.name.toLowerCase().includes(normalizedSearch) ||
      treat.description.toLowerCase().includes(normalizedSearch);

    return matchesStatus && matchesCategory && matchesSearch;
  });

  const pageSize = 12;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredTreats.length / pageSize),
  );

  const treats = filteredTreats.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  const pagination = {
    page,
    totalPages,
    total: filteredTreats.length,
  };

  const statistics = treatStatisticsQuery.data;

  return (
    <div className="space-y-6 pb-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Treats
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your cakes, pastries, drinks and gift products.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#021C73] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-900"
        >
          <Plus size={18} />
          Add new treat
        </button>
      </div>

      {/* Clickable treat statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => {
            setStatusFilter("all");
            setPage(1);
          }}
          className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
            statusFilter === "all"
              ? "border-blue-500 ring-2 ring-blue-100"
              : "border-slate-100"
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total treats
              </p>

              <p className="mt-2 text-3xl font-bold text-slate-900">
                {treatStatisticsQuery.isPending
                  ? "—"
                  : statistics?.total ?? "—"}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#021C73]">
              <Package size={23} />
            </div>
          </div>

          <p className="mt-3 text-xs font-medium text-blue-700">
            View all treats
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusFilter("active");
            setPage(1);
          }}
          className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
            statusFilter === "active"
              ? "border-green-500 ring-2 ring-green-100"
              : "border-slate-100"
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Active treats
              </p>

              <p className="mt-2 text-3xl font-bold text-green-700">
                {treatStatisticsQuery.isPending
                  ? "—"
                  : statistics?.active ?? "—"}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <CheckCircle2 size={23} />
            </div>
          </div>

          <p className="mt-3 text-xs font-medium text-green-700">
            View active treats
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusFilter("inactive");
            setPage(1);
          }}
          className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
            statusFilter === "inactive"
              ? "border-slate-500 ring-2 ring-slate-200"
              : "border-slate-100"
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Inactive treats
              </p>

              <p className="mt-2 text-3xl font-bold text-slate-700">
                {treatStatisticsQuery.isPending
                  ? "—"
                  : statistics?.inactive ?? "—"}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <EyeOff size={23} />
            </div>
          </div>

          <p className="mt-3 text-xs font-medium text-slate-600">
            View inactive treats
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusFilter("outOfStock");
            setPage(1);
          }}
          className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
            statusFilter === "outOfStock"
              ? "border-red-500 ring-2 ring-red-100"
              : "border-slate-100"
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Out of stock
              </p>

              <p className="mt-2 text-3xl font-bold text-red-600">
                {treatStatisticsQuery.isPending
                  ? "—"
                  : statistics?.outOfStock ?? "—"}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle size={23} />
            </div>
          </div>

          <p className="mt-3 text-xs font-medium text-red-700">
            View out-of-stock treats
          </p>
        </button>
      </div>

      {treatStatisticsQuery.isError && (
        <p className="text-sm text-red-600">
          Could not load treat statistics:{" "}
          {treatStatisticsQuery.error.message}
        </p>
      )}

      {/* Search and category filter */}
      <div className="space-y-3">
        {statusFilter !== "all" && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
            <p className="text-sm text-blue-900">
              Showing{" "}
              {statusFilter === "outOfStock"
                ? "out-of-stock"
                : statusFilter}{" "}
              treats
            </p>

            <button
              type="button"
              onClick={() => {
                setStatusFilter("all");
                setPage(1);
              }}
              className="text-sm font-semibold text-blue-700 hover:text-blue-900"
            >
              Clear filter
            </button>
          </div>
        )}

        <div className="grid gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search treats..."
              className={`${inputClass} pl-10`}
            />
          </div>

          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="">All categories</option>

            {TREAT_CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Treat list */}
      {treatStatisticsQuery.isPending ? (
        <div className="rounded-2xl bg-white p-12 text-center text-slate-500">
          Loading treats...
        </div>
      ) : treatStatisticsQuery.isError ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-sm text-red-700">
          {treatStatisticsQuery.error.message}
        </div>
      ) : treats.length === 0 ? (
        <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center">
          <Package
            className="mx-auto mb-3 text-slate-300"
            size={36}
          />

          <h3 className="font-semibold text-slate-800">
            No treats found
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Add a product or try another search.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Stock</th>
                  <th className="px-5 py-4">Availability</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {treats.map((treat) => (
                  <tr
                    key={treat.id}
                    className="hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={treat.image}
                          alt={treat.name}
                          className="h-12 w-12 rounded-xl bg-slate-100 object-cover"
                        />

                        <div>
                          <p className="font-semibold text-slate-800">
                            {treat.name}
                          </p>

                          <p className="max-w-[220px] truncate text-xs text-slate-500">
                            {treat.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-700">
                        {TREAT_CATEGORIES.find(
                          (item) =>
                            item.value ===
                            getCategoryValue(treat.category),
                        )?.label ?? treat.category}
                      </p>

                      {treat.subcategory && (
                        <p className="mt-1 text-xs text-slate-400">
                          {GIFT_SUBCATEGORIES.find(
                            (item) =>
                              item.value ===
                              getSubcategoryValue(treat.subcategory),
                          )?.label ?? treat.subcategory}
                        </p>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-800">
                      {formatPrice(treat.price)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={
                          treat.stock <= 5
                            ? "font-semibold text-orange-600"
                            : "text-slate-600"
                        }
                      >
                        {treat.stock}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          treat.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {treat.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          title="Edit treat"
                          onClick={() => openEditForm(treat)}
                          className="rounded-lg p-2 text-blue-700 hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          title={
                            treat.isActive
                              ? "Deactivate"
                              : "Activate"
                          }
                          disabled={availabilityMutation.isPending}
                          onClick={() =>
                            availabilityMutation.mutate({
                              id: treat.id,
                              isActive: !treat.isActive,
                            })
                          }
                          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                        >
                          {treat.isActive ? (
                            <EyeOff size={17} />
                          ) : (
                            <Eye size={17} />
                          )}
                        </button>

                        <button
                          type="button"
                          title="Delete treat"
                          disabled={deleteMutation.isPending}
                          onClick={() => handleDelete(treat)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            Page {pagination.page} of {pagination.totalPages}
            {" · "}
            {pagination.total} products
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() =>
                setPage((current) => current - 1)
              }
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() =>
                setPage((current) => current + 1)
              }
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add/Edit Treat Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/60 p-3 sm:p-5">
          <div className="mx-auto my-2 w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl sm:my-4">
            {/* Modal header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-7">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingTreat
                    ? "Edit treat"
                    : "Add a new treat"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Fill in the product information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close form"
              >
                <X size={22} />
              </button>
            </div>

            {/* Scrollable form content */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="max-h-[calc(100vh-120px)] overflow-y-auto"
            >
              <div className="space-y-6 px-5 py-6 sm:px-7">
                {/* Product details */}
                <div>
                  <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-[#021C73]">
                    Product information
                  </h3>

                  <div className="space-y-5">
                    {/* Name */}
                    <div>
                      <label
                        htmlFor="treat-name"
                        className={labelClass}
                      >
                        Product name
                      </label>

                      <input
                        id="treat-name"
                        value={form.name}
                        maxLength={100}
                        onChange={(event) =>
                          updateField("name", event.target.value)
                        }
                        placeholder="e.g. Chocolate Cake"
                        className={`${inputClass} ${
                          errors.name
                            ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                            : ""
                        }`}
                      />

                      {errors.name && (
                        <p className={errorClass}>
                          {errors.name}
                        </p>
                      )}
                    </div>

                    {/* Description */}
                    <div>
                      <label
                        htmlFor="treat-description"
                        className={labelClass}
                      >
                        Product description
                      </label>

                      <textarea
                        id="treat-description"
                        rows={4}
                        maxLength={1000}
                        value={form.description}
                        onChange={(event) =>
                          updateField(
                            "description",
                            event.target.value,
                          )
                        }
                        placeholder="Describe this product..."
                        className={`${inputClass} resize-y ${
                          errors.description
                            ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                            : ""
                        }`}
                      />

                      <div className="mt-1.5 flex justify-between">
                        {errors.description ? (
                          <p className={errorClass}>
                            {errors.description}
                          </p>
                        ) : (
                          <span />
                        )}

                        <span className="text-xs text-slate-400">
                          {form.description.length}/1000
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100" />

                {/* Pricing and stock */}
                <div>
                  <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-[#021C73]">
                    Pricing and inventory
                  </h3>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="treat-price"
                        className={labelClass}
                      >
                        Price (₦)
                      </label>

                      <input
                        id="treat-price"
                        type="number"
                        min={1}
                        step={1}
                        value={form.price || ""}
                        onChange={(event) =>
                          updateField(
                            "price",
                            Number(event.target.value),
                          )
                        }
                        placeholder="35000"
                        className={`${inputClass} ${
                          errors.price
                            ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                            : ""
                        }`}
                      />

                      {errors.price && (
                        <p className={errorClass}>
                          {errors.price}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="treat-stock"
                        className={labelClass}
                      >
                        Stock quantity
                      </label>

                      <input
                        id="treat-stock"
                        type="number"
                        min={0}
                        step={1}
                        value={form.stock}
                        onChange={(event) =>
                          updateField(
                            "stock",
                            Number(event.target.value),
                          )
                        }
                        placeholder="10"
                        className={`${inputClass} ${
                          errors.stock
                            ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                            : ""
                        }`}
                      />

                      {errors.stock && (
                        <p className={errorClass}>
                          {errors.stock}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100" />

                {/* Categories */}
                <div>
                  <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-[#021C73]">
                    Product category
                  </h3>

                  <div>
                    <label
                      htmlFor="treat-category"
                      className={labelClass}
                    >
                      Category
                    </label>

                    <select
                      id="treat-category"
                      value={form.category}
                      onChange={(event) =>
                        handleCategoryChange(
                          event.target.value as TreatCategory,
                        )
                      }
                      className={`${inputClass} ${
                        errors.category ? "border-red-500" : ""
                      }`}
                    >
                      {TREAT_CATEGORIES.map((item) => (
                        <option
                          key={item.value}
                          value={item.value}
                        >
                          {item.label}
                        </option>
                      ))}
                    </select>

                    {errors.category && (
                      <p className={errorClass}>
                        {errors.category}
                      </p>
                    )}
                  </div>

                  {form.category === "GIFT_ITEMS" && (
                    <div className="mt-5">
                      <label
                        htmlFor="treat-subcategory"
                        className={labelClass}
                      >
                        Gift subcategory
                      </label>

                      <select
                        id="treat-subcategory"
                        value={form.subcategory ?? ""}
                        onChange={(event) =>
                          updateField(
                            "subcategory",
                            event.target.value
                              ? (event.target.value as GiftSubcategory)
                              : null,
                          )
                        }
                        className={`${inputClass} ${
                          errors.subcategory ? "border-red-500" : ""
                        }`}
                      >
                        <option value="">
                          Select a subcategory
                        </option>

                        {GIFT_SUBCATEGORIES.map((item) => (
                          <option
                            key={item.value}
                            value={item.value}
                          >
                            {item.label}
                          </option>
                        ))}
                      </select>

                      {errors.subcategory && (
                        <p className={errorClass}>
                          {errors.subcategory}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-100" />

                {/* Product image */}
                <div>
                  <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-[#021C73]">
                    Product image
                  </h3>

                  <ImageUploadField
                    value={form.image}
                    onChange={(url) =>
                      updateField("image", url)
                    }
                  />

                  {errors.image && (
                    <p className={errorClass}>
                      {errors.image}
                    </p>
                  )}
                </div>

                <div className="border-t border-slate-100" />

                {/* Availability */}
                <div className="rounded-xl bg-slate-50 p-4">
                  <label className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(event) =>
                        updateField(
                          "isActive",
                          event.target.checked,
                        )
                      }
                      className="h-4 w-4 accent-blue-700"
                    />

                    <span>
                      <span className="block text-sm font-semibold text-slate-800">
                        Make this product available
                      </span>

                      <span className="mt-1 block text-xs text-slate-500">
                        Active products can appear in the public shop
                        when stock is available.
                      </span>
                    </span>
                  </label>
                </div>

                {/* API submission error */}
                {submitError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    {submitError}
                  </p>
                )}
              </div>

              {/* Sticky footer */}
              <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={isSaving}
                  className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#021C73] px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving && (
                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />
                  )}

                  {isSaving
                    ? "Saving..."
                    : editingTreat
                      ? "Save changes"
                      : "Create treat"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {treatToDelete && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDeleteModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-treat-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={25} />
            </div>

            <div className="mt-4 text-center">
              <h2
                id="delete-treat-title"
                className="text-lg font-bold text-slate-900"
              >
                Delete this product?
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-slate-800">
                  {treatToDelete.name}
                </span>
                ? This action cannot be undone.
              </p>
            </div>

            {deleteError && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleteMutation.isPending}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleteMutation.isPending}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleteMutation.isPending && (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                )}

                {deleteMutation.isPending
                  ? "Deleting..."
                  : "Yes, delete product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
