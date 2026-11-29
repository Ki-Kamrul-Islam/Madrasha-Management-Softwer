import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import * as employeeService from "../../../services/employeeService.js";

export function useEmployees(type) {
    const { user: actor } = useAuth();
    const [state, setState] = useState({
        employees: [],
        loading: true,
        error: null,
    });

    const reload = useCallback(async () => {
        try {
            setState({
                employees: await employeeService.listEmployees(actor, type),
                loading: false,
                error: null,
            });
        } catch (error) {
            setState((s) => ({ ...s, loading: false, error }));
        }
    }, [actor, type]);

    useEffect(() => {
        reload();
    }, [reload]);

    return {
        ...state,
        archive: async (id) => {
            await employeeService.archiveEmployee(id, actor);
            await reload();
        },
    };
}

export function useEmployeeMutations() {
    const { user: actor } = useAuth();
    return {
        create: (data) => employeeService.createEmployee(data, actor),
        update: (id, data) => employeeService.updateEmployee(id, data, actor),
    };
}
