import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { uploadProof } from "@/lib/api";
import { isAllowedUploadImage, UPLOAD_IMAGE_ACCEPT } from "@/lib/uploadImage";
import { CuerFieldError } from "@/components/CuerFieldError";

type Props = {
  displayId: string;
  onUploaded: () => void;
  disabled?: boolean;
};

const MAX_BYTES = 3 * 1024 * 1024;

export function ProofUpload({ displayId, onUploaded, disabled }: Props) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = async (file: File | null) => {
    if (!file || disabled) return;
    if (!isAllowedUploadImage(file)) {
      setError(t("payment.uploadHint"));
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(t("payment.uploadTooLarge"));
      return;
    }
    setError(null);
    setFileName(file.name);
    setUploading(true);

    try {
      const dataUrl = await readAsDataUrl(file);
      setPreview(dataUrl);
      const base64 = dataUrl.split(",")[1] ?? "";
      await uploadProof(displayId, base64, file.type);
      onUploaded();
    } catch {
      setError(t("common.error"));
    } finally {
      setUploading(false);
    }
  };

  const dropClass = [
    "cuer-drop",
    preview || fileName ? "is-selected" : "",
    uploading ? "is-uploading" : "",
    error ? "is-error" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={dropClass}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        void handleFile(event.dataTransfer.files?.[0] ?? null);
      }}
    >
      <p className="cuer-muted" style={{ margin: 0 }}>
        {t("payment.uploadHint")}
      </p>
      <input
        ref={inputRef}
        type="file"
        accept={UPLOAD_IMAGE_ACCEPT}
        capture="environment"
        disabled={disabled || uploading}
        onChange={(e) => void handleFile(e.target.files?.[0] ?? null)}
      />
      {fileName ? <p style={{ margin: 0 }}>{fileName}</p> : null}
      {preview ? <img src={preview} alt="" className="cuer-drop-preview" /> : null}
      {error ? <CuerFieldError message={error} /> : null}
      {uploading ? <p style={{ margin: 0 }}>{t("common.loading")}</p> : null}
    </div>
  );
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
