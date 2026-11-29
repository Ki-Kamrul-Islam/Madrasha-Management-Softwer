// ছবি থাকলে ছবি, না থাকলে নামের প্রথম অক্ষর। নাম পাশেই থাকে, তাই ছবি শুধু সাজসজ্জা (alt খালি)।
export default function StudentAvatar({ name, src, size = 40 }) {
    const style = { width: size, height: size };
    if (src)
        return (
            <img
                src={src}
                alt=""
                style={style}
                className="shrink-0 rounded-full object-cover"
            />
        );
    return (
        <span
            aria-hidden
            style={{ ...style, fontSize: size * 0.4 }}
            className="flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-semibold text-primary"
        >
            {(name ?? "?").trim().charAt(0).toUpperCase()}
        </span>
    );
}
