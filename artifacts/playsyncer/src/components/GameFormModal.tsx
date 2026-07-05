import { useEffect, useRef, useState } from "react";
import { X, Gamepad2, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Game, GameStatus, Platform } from "@/domain/games/types";

const PLACEHOLDER_COVER =
  "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&auto=format&fit=crop";

export interface GameFormData {
  title: string;
  cover: string;
  platform: Platform;
  status: GameStatus;
}

interface Props {
  open: boolean;
  mode: "add" | "edit";
  initial?: Game;
  onSave: (data: GameFormData) => void;
  onClose: () => void;
}

const PLATFORMS: { value: Platform; label: string; desc: string }[] = [
  { value: "PS5_ONLY", label: "PS5 Only", desc: "فقط برای PlayStation 5" },
  { value: "PS4_AND_PS5", label: "PS4 + PS5", desc: "پشتیبانی از هر دو نسل" },
];

const STATUSES: { value: GameStatus; label: string }[] = [
  { value: "active", label: "فعال" },
  { value: "inactive", label: "غیرفعال" },
];

export function GameFormModal({ open, mode, initial, onSave, onClose }: Props) {
  const [title, setTitle] = useState("");
  const [cover, setCover] = useState("");
  const [platform, setPlatform] = useState<Platform>("PS5_ONLY");
  const [status, setStatus] = useState<GameStatus>("active");
  const [errors, setErrors] = useState<Partial<Record<"title" | "platform", string>>>({});
  const titleRef = useRef<HTMLInputElement>(null);

  // Sync fields when modal opens
  useEffect(() => {
    if (!open) return;
    if (mode === "edit" && initial) {
      setTitle(initial.title);
      setCover(initial.cover === PLACEHOLDER_COVER ? "" : initial.cover);
      setPlatform(initial.platform);
      setStatus(initial.status);
    } else {
      setTitle("");
      setCover("");
      setPlatform("PS5_ONLY");
      setStatus("active");
    }
    setErrors({});
    setTimeout(() => titleRef.current?.focus(), 50);
  }, [open, mode, initial]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // Lock body scroll — the modal overlay itself is scrollable instead
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  const validate = (): boolean => {
    const errs: typeof errors = {};
    if (!title.trim()) errs.title = "عنوان بازی الزامی است";
    if (!platform) errs.platform = "پلتفرم الزامی است";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      title: title.trim(),
      cover: cover.trim() || PLACEHOLDER_COVER,
      platform,
      status,
    });
  };

  return (
    /*
     * FIX: The overlay itself is overflow-y-auto so the modal content is
     * always reachable — even when it's taller than the viewport on small
     * screens or desktop windows. Body scroll remains locked.
     */
    <div
      className="fixed inset-0 z-50 overflow-y-auto animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-form-title"
    >
      {/* Backdrop — fixed so it doesn't scroll with the overlay */}
      <div
        className="fixed inset-0 bg-background/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Centering wrapper — min-h-full centres short modals; tall modals get top padding */}
      <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
        {/* Panel — relative to sit above backdrop; no overflow-hidden so nothing is clipped */}
        <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card shadow-elevated animate-slide-up">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-lg gradient-primary text-primary-foreground shadow-glow">
                <Gamepad2 className="h-4 w-4" />
              </div>
              <h2 id="game-form-title" className="text-base font-semibold">
                {mode === "add" ? "افزودن بازی جدید" : "ویرایش بازی"}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-accent transition-colors"
              aria-label="بستن"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-5 p-5">
              {/* Title */}
              <Field label="عنوان بازی" required error={errors.title}>
                <input
                  ref={titleRef}
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                  }}
                  placeholder="مثال: GTA VI"
                  className={cn(
                    "w-full rounded-xl border bg-muted/40 px-4 py-2.5 text-sm outline-none placeholder:text-muted-foreground/60 transition-all focus:ring-2 focus:ring-ring/30",
                    errors.title
                      ? "border-destructive focus:ring-destructive/30"
                      : "border-border focus:border-primary/60",
                  )}
                />
              </Field>

              {/* Cover URL */}
              <Field
                label="آدرس تصویر (اختیاری)"
                hint="در صورت خالی بودن، تصویر پیش‌فرض استفاده می‌شود"
              >
                <div className="relative">
                  <ImageIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <input
                    type="url"
                    value={cover}
                    onChange={(e) => setCover(e.target.value)}
                    placeholder="https://…"
                    dir="ltr"
                    className="w-full rounded-xl border border-border bg-muted/40 pr-10 pl-4 py-2.5 text-sm outline-none placeholder:text-muted-foreground/60 transition-all focus:border-primary/60 focus:ring-2 focus:ring-ring/30"
                  />
                </div>
                {cover && (
                  <div className="mt-2 overflow-hidden rounded-xl border border-border h-24 bg-muted">
                    <img
                      src={cover}
                      alt="پیش‌نمایش"
                      className="h-full w-full object-cover"
                      onError={(e) => (e.currentTarget.style.display = "none")}
                    />
                  </div>
                )}
              </Field>

              {/* Platform */}
              <Field label="پلتفرم" required error={errors.platform}>
                <div className="grid grid-cols-2 gap-2">
                  {PLATFORMS.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => {
                        setPlatform(p.value);
                        if (errors.platform)
                          setErrors((prev) => ({ ...prev, platform: undefined }));
                      }}
                      className={cn(
                        "rounded-xl border p-3 text-right transition-all",
                        platform === p.value
                          ? "border-primary bg-primary/10 shadow-glow"
                          : "border-border bg-muted/40 hover:border-primary/40",
                      )}
                    >
                      <div className="text-sm font-semibold">{p.label}</div>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">{p.desc}</div>
                    </button>
                  ))}
                </div>
              </Field>

              {/* Status */}
              <Field label="وضعیت">
                <div className="flex items-center gap-2">
                  {STATUSES.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setStatus(s.value)}
                      className={cn(
                        "flex-1 rounded-xl border py-2 text-center text-sm font-medium transition-all",
                        status === s.value
                          ? s.value === "active"
                            ? "border-success bg-success/10 text-success"
                            : "border-muted-foreground/40 bg-muted text-muted-foreground"
                          : "border-border bg-muted/40 text-muted-foreground hover:border-muted-foreground/40",
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </Field>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 border-t border-border px-5 py-4">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-xl gradient-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-soft transition-all hover:shadow-glow"
              >
                {mode === "add" ? "افزودن بازی" : "ذخیره تغییرات"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">
        {label}
        {required && <span className="mr-1 text-destructive">*</span>}
      </label>
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      {children}
      {error && <p className="text-[11px] text-destructive">{error}</p>}
    </div>
  );
}
