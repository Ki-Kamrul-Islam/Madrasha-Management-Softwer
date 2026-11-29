import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import * as studentService from "../../../services/studentService.js";

export function useStudents() {
    const { user: actor } = useAuth();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const reload = useCallback(async () => {
        try {
            setStudents(await studentService.listStudents(actor));
            setError(null);
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [actor]);

    useEffect(() => {
        reload();
    }, [reload]);

    return {
        students,
        loading,
        error,
        archive: async (id) => {
            await studentService.archiveStudent(id, actor);
            await reload();
        },
    };
}

// ফর্ম পাতার জন্য: তৈরি ও হালনাগাদ
export function useStudentMutations() {
    const { user: actor } = useAuth();
    return {
        create: (data, options) =>
            studentService.createStudent(data, actor, options),
        update: (id, data) => studentService.updateStudent(id, data, actor),
    };
}
