import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import * as userService from "../../../services/userService.js";

export function useUsers() {
    const { user: actor } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const reload = useCallback(async () => {
        try {
            setUsers(await userService.listUsers(actor));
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

    // প্রতিটি action শেষে তালিকা নতুন করে লোড হয়; error caller-এর কাছে যায়
    const run =
        (fn) =>
        async (...args) => {
            const result = await fn(...args, actor);
            await reload();
            return result;
        };

    return {
        users,
        loading,
        error,
        actions: {
            create: run((data, a) => userService.createUser(data, a)),
            update: run((id, data, a) => userService.updateUser(id, data, a)),
            setStatus: run((id, status, a) =>
                userService.setUserStatus(id, status, a),
            ),
            resetPassword: run((id, password, a) =>
                userService.resetUserPassword(id, password, a),
            ),
            archive: run((id, a) => userService.archiveUser(id, a)),
        },
    };
}
