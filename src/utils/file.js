export function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

export const formatBytes = (n) =>
    n < 1024 * 1024 ?
        `${Math.max(1, Math.round(n / 1024))} KB`
    :   `${(n / 1024 / 1024).toFixed(1)} MB`;
