// code হলো i18n key (যেমন "errors.usernameTaken")। UI সেটি অনুবাদ করে দেখায়।
export class AppError extends Error {
    constructor(code) {
        super(code);
        this.code = code;
    }
}

export const errorMessage = (t, err) =>
    err instanceof AppError ? t(err.code) : t("errors.generic");
