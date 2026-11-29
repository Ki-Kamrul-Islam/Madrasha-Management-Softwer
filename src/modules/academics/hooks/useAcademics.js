import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useClasses } from "../../../contexts/ClassContext.jsx";
import * as sessionService from "../../../services/academicSessionService.js";
import * as classService from "../../../services/classService.js";

export function useClassOverview() {
    const { user: actor } = useAuth();
    const { refresh: refreshOptions } = useClasses();
    const [state, setState] = useState({
        rows: [],
        loading: true,
        error: null,
    });

    const reload = useCallback(async () => {
        try {
            setState({
                rows: await classService.listClassOverview(actor),
                loading: false,
                error: null,
            });
        } catch (error) {
            setState((s) => ({ ...s, loading: false, error }));
        }
    }, [actor]);

    useEffect(() => {
        reload();
    }, [reload]);

    // প্রতিটি পরিবর্তনের পর তালিকা এবং সব ফর্মের শ্রেণি-বিকল্প নতুন করে লোড হয়
    const run =
        (fn) =>
        async (...args) => {
            const result = await fn(...args, actor);
            await Promise.all([reload(), refreshOptions()]);
            return result;
        };

    return {
        ...state,
        actions: {
            createClass: run((data, a) => classService.createClass(data, a)),
            updateClass: run((key, data, a) =>
                classService.updateClass(key, data, a),
            ),
            moveClass: run((key, dir, a) =>
                classService.moveClass(key, dir, a),
            ),
            archiveClass: run((key, a) => classService.archiveClass(key, a)),
            createSection: run((classKey, data, a) =>
                classService.createSection(classKey, data, a),
            ),
            updateSection: run((id, data, a) =>
                classService.updateSection(id, data, a),
            ),
            archiveSection: run((id, a) => classService.archiveSection(id, a)),
        },
    };
}

export function useTeacherOptions(enabled) {
    const { user: actor } = useAuth();
    const [teachers, setTeachers] = useState([]);
    useEffect(() => {
        if (!enabled) return;
        classService
            .listTeacherOptions(actor)
            .then(setTeachers)
            .catch(() => setTeachers([]));
    }, [actor, enabled]);
    return teachers;
}

export function useSessions() {
    const { user: actor } = useAuth();
    const [state, setState] = useState({
        sessions: [],
        loading: true,
        error: null,
    });

    const reload = useCallback(async () => {
        try {
            setState({
                sessions: await sessionService.listSessions(actor),
                loading: false,
                error: null,
            });
        } catch (error) {
            setState((s) => ({ ...s, loading: false, error }));
        }
    }, [actor]);

    useEffect(() => {
        reload();
    }, [reload]);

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
            create: run((data, a) => sessionService.createSession(data, a)),
            update: run((id, data, a) =>
                sessionService.updateSession(id, data, a),
            ),
            setCurrent: run((id, a) => sessionService.setCurrentSession(id, a)),
            archive: run((id, a) => sessionService.archiveSession(id, a)),
        },
    };
}
