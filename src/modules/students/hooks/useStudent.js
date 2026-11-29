import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import * as studentService from "../../../services/studentService.js";

// একজন শিক্ষার্থী + ছবি (+ নথি)। withDocuments=false হলে নথি লোড হয় না।
export function useStudent(id, { withDocuments = true, enabled = true } = {}) {
    const { user: actor } = useAuth();
    const [state, setState] = useState({
        student: null,
        photo: null,
        documents: [],
        loading: enabled,
        error: null,
    });

    const load = useCallback(async () => {
        if (!enabled) return;
        try {
            const student = await studentService.getStudent(id, actor);
            const [photo, documents] = await Promise.all([
                studentService.getStudentPhoto(id, actor),
                withDocuments ? studentService.listDocuments(id, actor) : [],
            ]);
            setState({
                student,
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
            setStatus: run((status) =>
                studentService.setStudentStatus(id, status, actor),
            ),
            archive: () => studentService.archiveStudent(id, actor),
            addDocument: run((doc) =>
                studentService.addDocument(id, doc, actor),
            ),
            removeDocument: run((docId) =>
                studentService.removeDocument(docId, actor),
            ),
        },
    };
}
