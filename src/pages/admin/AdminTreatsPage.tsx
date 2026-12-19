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
  Boxes,
  CheckCircle2,
  AlertTriangle,
  X,
  LoaderCircle,
} from "lucide-react";

import {
  adjustTreatStock,
  createTreat,
  deleteTreat,
  getTreatStockHistory,
  getAdminTreats,
  updateTreat,
  updateTreatAvailability,
} from "../../services/treat.service";
import type { StockAdjustment } from "../../services/treat.service";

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
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive" | "outOfStock">("all");

  const [showForm, setShowForm] = useState(false);
  const [editingTreat, setEditingTreat] = useState<Treat | null>(null);

  const [form, setForm] = useState<TreatInput>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [treatToDelete, setTreatToDelete] = useState<Treat | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [stockTreat, setStockTreat] = useState<Treat | null>(null);
  const [stockAdjustment, setStockAdjustment] = useState<StockAdjustment>("ADD");
  const [stockQuantity, setStockQuantity] = useState("1");
  const [stockNote, setStockNote] = useState("");
  const [stockError, setStockError] = useState("");

  // Load every admin treat page so the summary cards show complete counts,
  // not just the products visible on the current table page.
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
          { length: Math.max(0, firstPage.pagination.totalPages - 1) },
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
      queryClient.invalidateQueries({
        queryKey: ["admin", "treat-stock-history"],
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

  const stockMutation = useMutation({
    mutationFn: () => {
      if (!stockTreat) throw new Error("Select a product first.");
      const quantity = Number(stockQuantity);
      if (!Number.isSafeInteger(quantity) || quantity <= 0) {
        throw new Error("Enter a positive whole-number quantity.");
      }
      return adjustTreatStock(stockTreat.id, {
        adjustment: stockAdjustment,
        quantity,
        note: stockNote.trim() || undefined,
      });
    },
    onSuccess: async (result) => {
      setStockTreat(result.data);
      setStockQuantity("1");
      setStockNote("");
      setStockError("");
      await refreshTreats();
      await queryClient.invalidateQueries({
        queryKey: ["admin", "treat-stock-history", result.data.id],
      });
    },
    onError: (error: Error) => setStockError(error.message),
  });

  const stockHistoryQuery = useQuery({
    queryKey: ["admin", "treat-stock-history", stockTreat?.id],
    queryFn: () => getTreatStockHistory(stockTreat!.id),
    enabled: Boolean(stockTreat),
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
      stock: 0,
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

    if (
      !editingTreat &&
      (!Number.isInteger(form.stock) || form.stock < 0)
    ) {
      nextErrors.stock = "Enter a valid stock quantity (0 or more).";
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
      // Stock is entered only when creating a product. Existing stock is
      // managed exclusively through the Stock Management window.
      stock: editingTreat ? editingTreat.stock : form.stock,
      name: form.name.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      subcategory:
        form.category === "GIFT_ITEMS"
          ? form.subcategory
          : null,
    };

    if (editingTreat) {
      // Never send stock from the edit form; use Stock Management instead.
      const updatePayload: Partial<TreatInput> = { ...payload };
      delete updatePayload.stock;
      updateMutation.mutate({
        id: editingTreat.id,
        input: updatePayload,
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
  const totalPages = Math.max(1, Math.ceil(filteredTreats.length / pageSize));
  const treats = filteredTreats.slice((page - 1) * pageSize, page * pageSize);
  const pagination = {
    page,
    totalPages,
    total: filteredTreats.length,
  };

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

      {/* Treat statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total treats</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {treatStatisticsQuery.isPending ? "—" : treatStatisticsQuery.data?.total ?? "—"}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#021C73]">
              <Boxes size={23} />
            </div>
          </div>
          
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Active treats</p>
              <p className="mt-2 text-3xl font-bold text-green-700">
                {treatStatisticsQuery.isPending ? "—" : treatStatisticsQuery.data?.active ?? "—"}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <CheckCircle2 size={23} />
            </div>
          </div>
          
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Inactive treats</p>
              <p className="mt-2 text-3xl font-bold text-slate-700">
                {treatStatisticsQuery.isPending ? "—" : treatStatisticsQuery.data?.inactive ?? "—"}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <EyeOff size={23} />
            </div>
          </div>
          
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Out of stock</p>
              <p className="mt-2 text-3xl font-bold text-red-600">
                {treatStatisticsQuery.isPending ? "—" : treatStatisticsQuery.data?.outOfStock ?? "—"}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle size={23} />
            </div>
          </div>
          
        </div>
      </div>

      {treatStatisticsQuery.isError && (
        <p className="text-sm text-red-600">
          Could not load treat statistics: {treatStatisticsQuery.error.message}
        </p>
      )}

      {/* Search, category and status filters */}
      <div className="space-y-3">
        <div className="grid gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:grid-cols-[minmax(220px,1fr)_220px_200px]">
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

        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value as StatusFilter);
            setPage(1);
          }}
          className={inputClass}
          aria-label="Filter products by status"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="outOfStock">Out of stock</option>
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
          <Boxes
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

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`text-sm font-medium ${
                          treat.stock === 0 ? "text-red-600" : "text-slate-700"
                        }`}
                      >
                        {treat.stock} available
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
                          title="Manage stock and view history"
                          aria-label={`Manage stock for ${treat.name}`}
                          onClick={() => {
                            setStockTreat(treat);
                            setStockAdjustment("ADD");
                            setStockQuantity("1");
                            setStockNote("");
                            setStockError("");
                          }}
                          className="rounded-lg p-2 text-green-700 transition hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-200"
                        >
                          <Boxes size={18} />
                        </button>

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

                {/* Pricing */}
                <div>
                  <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-[#021C73]">
                    Pricing
                  </h3>

                  <div className="w-full">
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
                </div>

                {!editingTreat && (
                  <>
                    <div className="border-t border-slate-100" />

                    {/* Initial stock is required only when creating a product. */}
                    <div>
                      <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-[#021C73]">
                        Initial stock
                      </h3>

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
                          updateField("stock", Number(event.target.value))
                        }
                        placeholder="e.g. 10"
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
                  </>
                )}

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
                        errors.category
                          ? "border-red-500"
                          : ""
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
                          errors.subcategory
                            ? "border-red-500"
                            : ""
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

      {/* Combined stock management and stock history modal */}
      {stockTreat && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">
          <div className="my-4 max-h-[92vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Stock management
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {stockTreat.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStockTreat(null)}
                disabled={stockMutation.isPending}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close stock management"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[calc(92vh-73px)] space-y-6 overflow-y-auto p-5 sm:p-6">
              {/* Current stock summary */}
              <div className="flex items-center justify-between rounded-xl bg-green-50 px-4 py-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
                    Current stock
                  </p>
                  <p className="mt-1 text-2xl font-bold text-green-800">
                    {stockTreat.stock}
                  </p>
                </div>
                <Boxes size={28} className="text-green-700" />
              </div>

              {/* Stock history appears first */}
              <section>
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wide text-[#021C73]">
                      Stock history
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      A timeline of stock additions and removals.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {stockHistoryQuery.data?.pagination.total ?? 0} records
                  </span>
                </div>

                {stockHistoryQuery.isPending ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    Loading stock history...
                  </p>
                ) : stockHistoryQuery.isError ? (
                  <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                    {stockHistoryQuery.error.message}
                  </p>
                ) : stockHistoryQuery.data.data.length === 0 ? (
                  <p className="py-6 text-sm text-slate-500">
                    No stock history has been recorded for this product yet.
                  </p>
                ) : (
                  <div className="relative ml-2 border-l-2 border-slate-200 pl-6">
                    {stockHistoryQuery.data.data.map((entry, index) => {
                      const isInitialStock =
                        entry.note?.toLowerCase().includes("initial stock") ??
                        false;
                      const date = new Date(entry.createdAt);

                      const dateLabel = date.toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      });

                      const timeLabel = date.toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true,
                      });

                      return (
                        <article
                          key={entry.id}
                          className={`relative pb-7 last:pb-1 ${
                            index === 0 ? "pt-0" : ""
                          }`}
                        >
                          <span
                            className={`absolute -left-[33px] top-1.5 h-3.5 w-3.5 rounded-full border-[3px] border-white ring-1 ${
                              entry.adjustment === "ADD"
                                ? "bg-green-600 ring-green-200"
                                : "bg-red-500 ring-red-200"
                            }`}
                          />
                          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <h4 className="text-sm font-semibold text-slate-900">
                                {isInitialStock
                                  ? "Initial stock added"
                                  : entry.adjustment === "ADD"
                                    ? `Stock increased by ${entry.quantity}`
                                    : `Stock reduced by ${entry.quantity}`}
                              </h4>
                              <p
                                className={`mt-1 text-sm font-bold ${
                                  entry.adjustment === "ADD"
                                    ? "text-green-700"
                                    : "text-red-600"
                                }`}
                              >
                                {entry.adjustment === "ADD" ? "+" : "−"}
                                {entry.quantity}
                              </p>
                            </div>
                            <p className="text-xs text-slate-500 sm:text-right">
                              {dateLabel} · {timeLabel}
                            </p>
                          </div>

                          <p className="mt-2 text-sm text-slate-600">
                            Previous stock:{" "}
                            <strong className="text-slate-800">
                              {entry.previousStock}
                            </strong>
                            {" → "}
                            New stock:{" "}
                            <strong className="text-slate-800">
                              {entry.newStock}
                            </strong>
                          </p>

                          {entry.note && !isInitialStock && (
                            <p className="mt-1 text-xs text-slate-500">
                              Note: {entry.note}
                            </p>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <div className="border-t border-slate-100" />

              {/* Stock adjustment controls below the history */}
              <section>
                <div className="mb-4">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-[#021C73]">
                    Update stock
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Add new products to inventory or record removed products.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStockAdjustment("ADD");
                        setStockError("");
                      }}
                      className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                        stockAdjustment === "ADD"
                          ? "border-green-600 bg-green-50 text-green-700"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      + Add stock
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStockAdjustment("REMOVE");
                        setStockError("");
                      }}
                      className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                        stockAdjustment === "REMOVE"
                          ? "border-red-600 bg-red-50 text-red-700"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      − Remove stock
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="stock-adjustment-quantity"
                      className={labelClass}
                    >
                      Quantity
                    </label>
                    <input
                      id="stock-adjustment-quantity"
                      type="number"
                      min="1"
                      step="1"
                      value={stockQuantity}
                      onChange={(event) => {
                        setStockQuantity(event.target.value);
                        setStockError("");
                      }}
                      className={inputClass}
                      placeholder="Enter quantity"
                    />
                    {stockAdjustment === "REMOVE" && (
                      <p className="mt-1 text-xs text-slate-500">
                        Current stock: {stockTreat.stock}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="stock-adjustment-note"
                      className={labelClass}
                    >
                      Note (optional)
                    </label>
                    <textarea
                      id="stock-adjustment-note"
                      rows={2}
                      maxLength={500}
                      value={stockNote}
                      onChange={(event) => setStockNote(event.target.value)}
                      placeholder={
                        stockAdjustment === "ADD"
                          ? "e.g. New batch received"
                          : "e.g. Damaged products removed"
                      }
                      className={inputClass}
                    />
                  </div>

                  {stockError && (
                    <p
                      role="alert"
                      className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                    >
                      {stockError}
                    </p>
                  )}

                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => setStockTreat(null)}
                      disabled={stockMutation.isPending}
                      className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 disabled:opacity-50"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={() => stockMutation.mutate()}
                      disabled={stockMutation.isPending}
                      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 ${
                        stockAdjustment === "ADD"
                          ? "bg-green-700 hover:bg-green-800"
                          : "bg-red-600 hover:bg-red-700"
                      }`}
                    >
                      {stockMutation.isPending && (
                        <LoaderCircle size={17} className="animate-spin" />
                      )}
                      {stockMutation.isPending
                        ? "Saving..."
                        : stockAdjustment === "ADD"
                          ? "Confirm stock addition"
                          : "Confirm stock removal"}
                    </button>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {treatToDelete && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDeleteModal();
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
                  <LoaderCircle size={17} className="animate-spin" />
                )}
                {deleteMutation.isPending ? "Deleting..." : "Yes, delete product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
