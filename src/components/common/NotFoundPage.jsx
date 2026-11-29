import { Link } from "react-router-dom";
import { useLanguage } from "../../contexts/LanguageContext.jsx";

export default function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-semibold">{t("notFound.title")}</h1>
      <Link to="/" className="mt-4 inline-block text-primary underline">
        {t("notFound.back")}
      </Link>
    </div>
  );
}
