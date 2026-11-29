import { AppError } from "./AppError.js";

// ছবি ছোট করে JPEG data URL বানায়। LocalStorage-এর জায়গা বাঁচাতে সর্বোচ্চ ১৬০px।
export async function resizeImageToDataUrl(
    file,
    maxSize = 160,
    quality = 0.75,
) {
    if (!file.type.startsWith("image/"))
        throw new AppError("errors.invalidFile");
    let bitmap;
    try {
        bitmap = await createImageBitmap(file);
    } catch {
        throw new AppError("errors.invalidFile");
    }
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas
        .getContext("2d")
        .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    return canvas.toDataURL("image/jpeg", quality);
}
