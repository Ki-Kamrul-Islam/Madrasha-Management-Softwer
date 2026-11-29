import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import * as attendanceService from "../../../services/employeeAttendanceService.js";

// দিনের তালিকা + সেদিনের সংরক্ষিত হাজিরা। date খালি/অবৈধ হলে কিছু লোড হয় না।
export function useDayAttendance(date) {
    const { user: actor } = useAuth();
    const [state, setState] = useState({
        roster: [],
        day: {},
        loading: true,
        error: null,
    });

    useEffect(() => {
        if (!date) {
            setState({ roster: [], day: {}, loading: false, error: null });
            return undefined;
        }
        let cancelled = false;
        setState((s) => ({ ...s, loading: true }));
        Promise.all([
            attendanceService.listRoster(actor),
            attendanceService.getDayAttendance(date, actor),
        ])
            .then(
                ([roster, day]) =>
                    !cancelled &&
                    setState({ roster, day, loading: false, error: null }),
            )
            .catch(
                (error) =>
                    !cancelled &&
                    setState({ roster: [], day: {}, loading: false, error }),
            );
        return () => {
            cancelled = true;
        };
    }, [date, actor]);

    const save = useCallback(
        async (entries) => {
            const day = await attendanceService.saveDayAttendance(
                date,
                entries,
                actor,
            );
            setState((s) => ({ ...s, day }));
            return day;
        },
        [date, actor],
    );

    return { ...state, save };
}

export function useMonthSummary(month, type) {
    const { user: actor } = useAuth();
    const [state, setState] = useState({
        rows: [],
        loading: true,
        error: null,
    });

    useEffect(() => {
        if (!month) {
            setState({ rows: [], loading: false, error: null });
            return undefined;
        }
        let cancelled = false;
        setState((s) => ({ ...s, loading: true }));
        attendanceService
            .getMonthSummary(month, actor, type)
            .then(
                (rows) =>
                    !cancelled &&
                    setState({ rows, loading: false, error: null }),
            )
            .catch(
                (error) =>
                    !cancelled && setState({ rows: [], loading: false, error }),
            );
        return () => {
            cancelled = true;
        };
    }, [month, type, actor]);

    return state;
}

export function useEmployeeMonth(employeeRef, month, enabled) {
    const { user: actor } = useAuth();
    const [state, setState] = useState({
        detail: null,
        loading: enabled,
        error: null,
    });

    useEffect(() => {
        if (!enabled || !month) {
            setState({ detail: null, loading: false, error: null });
            return undefined;
        }
        let cancelled = false;
        setState((s) => ({ ...s, loading: true }));
        attendanceService
            .getEmployeeMonthDetail(employeeRef, month, actor)
            .then(
                (detail) =>
                    !cancelled &&
                    setState({ detail, loading: false, error: null }),
            )
            .catch(
                (error) =>
                    !cancelled &&
                    setState({ detail: null, loading: false, error }),
            );
        return () => {
            cancelled = true;
        };
    }, [employeeRef, month, enabled, actor]);

    return state;
}
