import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import * as employeeService from "../../../services/employeeService.js";

export function useEmployee(id, { withDocuments = true, enabled = true } = {}) {
    const { user: actor } = useAuth();
    const [state, setState] = useState({
        employee: null,
        photo: null,
        documents: [],
        loading: enabled,
        error: null,
    });

    const load = useCallback(async () => {
        if (!enabled) return;
        try {
            const employee = await employeeService.getEmployee(id, actor);
            const [photo, documents] = await Promise.all([
                employeeService.getEmployeePhoto(id, actor),
                withDocuments ? employeeService.listDocuments(id, actor) : [],
            ]);
            setState({
                employee,
                photo,
                documents,
                loading: false,
                error: null,
            });
        } catch (error) {
            setState((s) => ({ ...s, loading: false, error }));
        }
    }, [id, actor, enabled, withDocuments]);

    useEffect(() => {
        load();
    }, [load]);

    const run =
        (fn) =>
        async (...args) => {
            const result = await fn(...args);
            await load();
            return result;
        };

    return {
        ...state,
        actions: {
            setStatus: run((payload) =>
                employeeService.setEmployeeStatus(id, payload, actor),
            ),
            archive: () => employeeService.archiveEmployee(id, actor),
            addDocument: run((doc) =>
                employeeService.addDocument(id, doc, actor),
            ),
            removeDocument: run((docId) =>
                employeeService.removeDocument(docId, actor),
            ),
        },
    };
}
