import { DOCUMENT_TYPES } from "../../../constants/academic.js";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import DocumentManager from "../../../components/common/DocumentManager.jsx";

// চিকিৎসা-নথির ধরন শুধু চিকিৎসা তথ্যের অনুমতিপ্রাপ্তরা বেছে নিতে পারেন
export default function StudentDocuments({
    documents,
    canEdit,
    canMedical,
    onAdd,
    onRemove,
}) {
    const { t } = useLanguage();
    const types = DOCUMENT_TYPES.filter((d) => d !== "medical" || canMedical);
    return (
        <DocumentManager
            documents={documents}
            types={types}
            typeLabel={(d) => t(`students.doc_${d}`)}
            canEdit={canEdit}
            onAdd={onAdd}
            onRemove={onRemove}
        />
    );
}
