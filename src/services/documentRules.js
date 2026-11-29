import {
    DOCUMENT_MIME_TYPES,
    MAX_DOCUMENT_BYTES,
} from "../constants/academic.js";
import { AppError } from "../utils/AppError.js";

// নথির ফাইল যাচাই: ধরন, data URL মিল, আকার (শিক্ষার্থী ও কর্মীর নথিতে একই নিয়ম)
export function assertValidDocumentFile(doc) {
    if (
        !DOCUMENT_MIME_TYPES.includes(doc.mimeType) ||
        typeof doc.dataUrl !== "string" ||
        !doc.dataUrl.startsWith(`data:${doc.mimeType}`)
    )
        throw new AppError("errors.invalidFile");
    if (!(doc.size > 0) || doc.size > MAX_DOCUMENT_BYTES)
        throw new AppError("errors.fileTooLarge");
}
