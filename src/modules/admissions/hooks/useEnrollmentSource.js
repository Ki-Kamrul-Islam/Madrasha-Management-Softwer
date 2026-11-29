import { useEffect, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { getApplicationForEnrollment } from "../../../services/admissionService.js";

// শিক্ষার্থী-ফর্ম "?application=ID" দিয়ে খুললে অনুমোদিত আবেদনটি লোড করে (না থাকলে কিছু করে না)
export function useEnrollmentSource(applicationId) {
    const { user: actor } = useAuth();
    const [state, setState] = useState({
        application: null,
        loading: Boolean(applicationId),
        error: null,
    });

    useEffect(() => {
        if (!applicationId) {
            setState({ application: null, loading: false, error: null });
            return undefined;
        }
        let cancelled = false;
        getApplicationForEnrollment(applicationId, actor)
            .then(
                (application) =>
                    !cancelled &&
                    setState({ application, loading: false, error: null }),
            )
            .catch(
                (error) =>
                    !cancelled &&
                    setState({ application: null, loading: false, error }),
            );
        return () => {
            cancelled = true;
        };
    }, [applicationId, actor]);

    return state;
}
