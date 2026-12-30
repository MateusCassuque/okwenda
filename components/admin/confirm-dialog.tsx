"use client";

import { useState } from "react";
import { Loader2, TriangleAlert } from "lucide-react";
import { Modal } from "@/components/admin/modal";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  onConfirm: () => Promise<void> | void;
  onClose: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  tone = "danger",
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title={title}
      size="sm"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={busy} className="btn btn-outline">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={busy}
            className={tone === "danger" ? "btn btn-danger" : "btn btn-navy"}
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {busy ? "A processar…" : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        <span
          className={
            tone === "danger"
              ? "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-brand-red"
              : "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-brand-blue"
          }
        >
          <TriangleAlert className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="pt-1 text-pretty text-[14.5px] leading-relaxed text-slateink">{message}</p>
      </div>
    </Modal>
  );
}
