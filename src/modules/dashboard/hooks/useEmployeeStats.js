import { useEffect, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { getEmployeeOverview } from "../../../services/dashboardService.js";

export function useEmployeeStats(enabled) {
    const { user: actor } = useAuth();
    const [state, setState] = useState({
        data: null,
        loading: enabled,
        error: null,
    });

    useEffect(() => {
        if (!enabled) {
            setState({ data: null, loading: false, error: null });
            return undefined;
        }
        let cancelled = false;
        getEmployeeOverview(actor)
            .then(
                (data) =>
                    !cancelled &&
                    setState({ data, loading: false, error: null }),
            )
            .catch(
                (error) =>
                    !cancelled &&
                    setState({ data: null, loading: false, error }),
            );
        return () => {
            cancelled = true;
        };
    }, [enabled, actor]);

    return state;
}
