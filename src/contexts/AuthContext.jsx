import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import * as authService from "../services/authService.js";
import { getRolePermissions } from "../services/permissionService.js";

const AuthContext = createContext(null);
const initial = { status: "loading", user: null, permissions: [] };

export function AuthProvider({ children }) {
    const [state, setState] = useState(initial);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            let next;
            if (await authService.needsSetup())
                next = { status: "needsSetup", user: null, permissions: [] };
            else {
                const user = await authService.restoreSession();
                next =
                    user ?
                        {
                            status: "authenticated",
                            user,
                            permissions: await getRolePermissions(user.role),
                        }
                    :   { status: "anonymous", user: null, permissions: [] };
            }
            if (!cancelled) setState(next);
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    const authenticate = useCallback(async (user) => {
        setState({
            status: "authenticated",
            user,
            permissions: await getRolePermissions(user.role),
        });
    }, []);

    const login = useCallback(
        async (username, password) =>
            authenticate(await authService.login(username, password)),
        [authenticate],
    );
    const setup = useCallback(
        async (data) => authenticate(await authService.setupFirstAdmin(data)),
        [authenticate],
    );

    const logout = useCallback(async () => {
        await authService.logout(state.user);
        setState({ status: "anonymous", user: null, permissions: [] });
    }, [state.user]);

    // রোলের অনুমতি বদলালে নিজের অনুমতিও হালনাগাদ করতে
    const refreshPermissions = useCallback(async () => {
        if (state.user) {
            const permissions = await getRolePermissions(state.user.role);
            setState((s) => ({ ...s, permissions }));
        }
    }, [state.user]);

    const can = useCallback(
        (permission) => state.permissions.includes(permission),
        [state.permissions],
    );

    const value = useMemo(
        () => ({ ...state, login, setup, logout, can, refreshPermissions }),
        [state, login, setup, logout, can, refreshPermissions],
    );
    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
    return ctx;
}
