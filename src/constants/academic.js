// ডিফল্ট ক্লাস-তালিকা: শুধু প্রথমবার ক্লাস-তালিকা বসাতে (সিড) ব্যবহার হয়। এরপর ক্লাস আসে "শ্রেণি ও সেশন" পাতা থেকে।
export const CLASS_KEYS = [
    "play",
    "nursery",
    "kg",
    "c1",
    "c2",
    "c3",
    "c4",
    "c5",
    "c6",
    "c7",
    "c8",
    "c9",
    "c10",
];
export const GENDERS = ["male", "female"];
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
export const RESIDENCY = ["day", "residential"];
export const STUDENT_STATUSES = ["active", "transferred", "alumni"];

export const DOCUMENT_TYPES = [
    "birth_certificate",
    "transfer_certificate",
    "previous_marksheet",
    "guardian_id",
    "medical",
    "other",
];
export const DOCUMENT_MIME_TYPES = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
];
export const MAX_DOCUMENT_BYTES = 300 * 1024;
export const MAX_DOCUMENTS_PER_STUDENT = 10;

export const APPLICATION_STATUSES = [
    "pending",
    "under_review",
    "approved",
    "waitlisted",
    "rejected",
    "enrolled",
];
// "enrolled" শুধু ভর্তি নিশ্চিত করার সময় নিজে থেকে বসে, হাতে বেছে নেওয়া যায় না।
export const ALLOWED_TRANSITIONS = {
    pending: ["under_review", "approved", "waitlisted", "rejected"],
    under_review: ["approved", "waitlisted", "rejected"],
    waitlisted: ["approved", "rejected"],
    approved: ["rejected"],
    rejected: ["under_review"],
    enrolled: [],
};

export const CLASS_GROUPS = ["general", "science", "commerce", "arts", "hifz"];
