import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Trash2, Upload } from "lucide-react";
import { uploadTreatImage } from "../../services/cloudinary.service";

interface ImageUploadFieldProps {
  value: string;
  onChange: (url: string) => void;
}

export default function ImageUploadField({
  value,
  onChange,
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setUploading(true);

    try {
      const result = await uploadTreatImage(file);
      onChange(result.secure_url);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload image.",
      );
    } finally {
      setUploading(false);

      // Allows the same file to be selected again.
      event.target.value = "";
    }
  }

  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        Product image
      </label>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {value ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200">
          <div className="relative h-56 bg-slate-50">
            <img
              src={value}
              alt="Selected product"
              className="h-full w-full object-contain"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-3">
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Image selected
              </p>
              
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <Upload size={15} />
                Change
              </button>

              <button
                type="button"
                disabled={uploading}
                onClick={() => onChange("")}
                className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                title="Remove selected image"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="flex min-h-48 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center transition hover:border-blue-500 hover:bg-blue-50/50 disabled:cursor-wait disabled:opacity-60"
        >
          {uploading ? (
            <LoaderCircle
              size={30}
              className="animate-spin text-blue-700"
            />
          ) : (
            <div className="rounded-full bg-blue-100 p-4 text-blue-700">
              <ImagePlus size={26} />
            </div>
          )}

          <p className="mt-3 text-sm font-semibold text-slate-800">
            {uploading ? "Uploading image..." : "Choose an image"}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Select from your device · JPG, PNG or WEBP · Maximum 5MB
          </p>
        </button>
      )}

      {error && (
        <p className="mt-2 rounded-lg bg-red-50 p-3 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}