"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { AlertCircle, ImageIcon, Link2, Loader2, Upload } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";
import { ApiClientError, apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/utils";

interface ImageFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  required?: boolean;
  /** Proporção da pré-visualização. */
  aspect?: "video" | "square" | "wide";
}

export function ImageField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  required,
  aspect = "video",
}: ImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadError(null);

    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
      setUploadError("Formato não suportado. Utilize JPG, PNG, WebP ou AVIF.");
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setUploadError("A imagem não pode exceder 6 MB.");
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await apiFetch<{ ok: boolean; url: string }>("/api/admin/upload", { method: "POST", body });
      if (response.url) {
        onChange(response.url);
      }
    } catch (err) {
      setUploadError(err instanceof ApiClientError ? err.message : "Não foi possível carregar a imagem.");
    } finally {
      setUploading(false);
    }
  };

  const previewClass =
    aspect === "square" ? "h-20 w-20" : aspect === "wide" ? "h-20 w-full sm:w-48" : "h-20 w-32";

  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
        {required ? <span className="text-brand-red"> *</span> : null}
      </label>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div
          className={cn(
            "relative shrink-0 overflow-hidden rounded-xl border border-ink-900/10 bg-ivory-100",
            previewClass,
          )}
        >
          {value ? (
            <SmartImage src={value} alt="Pré-visualização da imagem" fill sizes="200px" className="object-cover" />
          ) : (
            <span className="flex h-full w-full flex-col items-center justify-center gap-1 text-slateink/60">
              <ImageIcon className="h-5 w-5" aria-hidden="true" />
              <span className="text-[10.5px] font-semibold">Sem imagem</span>
            </span>
          )}
          {uploading ? (
            <span className="absolute inset-0 flex items-center justify-center bg-ink-950/60 text-white">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            </span>
          ) : null}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="relative">
            <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slateink/55" aria-hidden="true" />
            <input
              id={id}
              type="text"
              value={value}
              onChange={(event) => {
                setUploadError(null);
                onChange(event.target.value);
              }}
              placeholder="/images/foto.jpg ou https://…"
              aria-invalid={Boolean(error) || Boolean(uploadError)}
              className={cn("input input-sm pl-9 text-[13px]", (error || uploadError) && "input-invalid")}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              onChange={handleFile}
              tabIndex={-1}
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="btn btn-outline btn-sm"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {uploading ? "A carregar…" : "Carregar imagem"}
            </button>
            <span className="text-[11.5px] text-slateink/80">JPG, PNG ou WebP · máx. 6 MB</span>
          </div>
        </div>
      </div>

      {error || uploadError ? (
        <p role="alert" className="field-error">
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {uploadError || error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[12px] text-slateink/80">{hint}</p>
      ) : null}
    </div>
  );
}
