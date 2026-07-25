import { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const MAX_BYTES = 1.5 * 1024 * 1024; // 1.5 MB
const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.readAsDataURL(file);
  });
}

type ImageUploadProps = {
  value: string;
  onChange: (base64: string) => void;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

export function ImageUpload({
  value,
  onChange,
  label = "Image",
  required,
  disabled,
  className,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Image must be under 1.5 MB");
      return;
    }
    setBusy(true);
    try {
      const base64 = await fileToBase64(file);
      onChange(base64);
      toast.success("Image ready");
    } catch {
      toast.error("Could not read image");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      {label && <div className="text-sm font-medium">{label}</div>}
      <div className="flex flex-wrap items-start gap-4">
        <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary/40">
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full place-items-center text-muted-foreground">
              <ImagePlus className="h-7 w-7" />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2 min-w-0 flex-1">
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            disabled={disabled || busy}
            required={required && !value}
            className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-foreground hover:file:bg-primary/90 disabled:opacity-60"
            onChange={(e) => void onFile(e.target.files?.[0])}
          />
          <p className="text-xs text-muted-foreground">
            Upload JPG, PNG, WebP or GIF (max 1.5 MB). Stored as base64 in MongoDB.
          </p>
          {value && (
            <button
              type="button"
              disabled={disabled || busy}
              onClick={() => onChange("")}
              className="inline-flex w-fit items-center gap-1.5 text-xs text-terracotta hover:underline disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove image
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
