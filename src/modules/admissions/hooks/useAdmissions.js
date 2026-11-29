import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import * as admissionService from "../../../services/admissionService.js";

export function useAdmissions() {
    const { user: actor } = useAuth();
    const [state, setState] = useState({
        applications: [],
        overview: null,
        loading: true,
        error: null,
    });

    const reload = useCallback(async () => {
        try {
            const [applications, overview] = await Promise.all([
                admissionService.listApplications(actor),
                admissionService.getAdmissionOverview(actor),
            ]);
            setState({ applications, overview, loading: false, error: null });
        } catch (error) {
            setState((s) => ({ ...s, loading: false, error }));
        }
    }, [actor]);

    useEffect(() => {
        reload();
    }, [reload]);

    // প্রতিটি কাজ শেষে তালিকা ও পরিসংখ্যান নতুন করে লোড হয়; ত্রুটি ডাকা পাতার কাছে যায়
    const run =
        (fn) =>
        async (...args) => {
            const result = await fn(...args, actor);
            await reload();
            return result;
        };

    return {
        ...state,
        actions: {
            create: run((data, a) =>
                admissionService.createApplication(data, a),
            ),
            update: run((id, data, a) =>
                admissionService.updateApplication(id, data, a),
            ),
            setStatus: run((id, status, note, a) =>
                admissionService.setApplicationStatus(id, status, note, a),
            ),
            setTestScore: run((id, score, a) =>
                admissionService.setTestScore(id, score, a),
            ),
            archive: run((id, a) => admissionService.archiveApplication(id, a)),
        },
    };
}
