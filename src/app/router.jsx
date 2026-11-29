import { createBrowserRouter } from "react-router-dom";
import { PERMISSIONS } from "../constants/permissions.js";
import DashboardLayout from "../layouts/DashboardLayout/DashboardLayout.jsx";
import DashboardPage from "../modules/dashboard/pages/DashboardPage.jsx";
import LoginPage from "../modules/auth/pages/LoginPage.jsx";
import SetupPage from "../modules/auth/pages/SetupPage.jsx";
import UsersPage from "../modules/users/pages/UsersPage.jsx";
import RolesPage from "../modules/roles/pages/RolesPage.jsx";
import StudentsPage from "../modules/students/pages/StudentsPage.jsx";
import StudentFormPage from "../modules/students/pages/StudentFormPage.jsx";
import StudentProfilePage from "../modules/students/pages/StudentProfilePage.jsx";
import AdmissionsPage from "../modules/admissions/pages/AdmissionsPage.jsx";
import AcademicsPage from "../modules/academics/pages/AcademicsPage.jsx";
import EmployeesPage from "../modules/employees/pages/EmployeesPage.jsx";
import EmployeeFormPage from "../modules/employees/pages/EmployeeFormPage.jsx";
import EmployeeProfilePage from "../modules/employees/pages/EmployeeProfilePage.jsx";
import EmployeeAttendancePage from "../modules/employees/pages/EmployeeAttendancePage.jsx";
import NotFoundPage from "../components/common/NotFoundPage.jsx";
import ProtectedRoute from "../components/common/ProtectedRoute.jsx";

export const router = createBrowserRouter([
    { path: "/setup", element: <SetupPage /> },
    { path: "/login", element: <LoginPage /> },
    {
        path: "/",
        element: (
            <ProtectedRoute>
                <DashboardLayout />
            </ProtectedRoute>
        ),
        children: [
            {
                index: true,
                element: (
                    <ProtectedRoute permission={PERMISSIONS.DASHBOARD_VIEW}>
                        <DashboardPage />
                    </ProtectedRoute>
                ),
            },
            {
                path: "students",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.STUDENTS_VIEW}>
                        <StudentsPage />
                    </ProtectedRoute>
                ),
            },
            {
                path: "students/new",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.STUDENTS_EDIT}>
                        <StudentFormPage />
                    </ProtectedRoute>
                ),
            },
            {
                path: "students/:id",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.STUDENTS_VIEW}>
                        <StudentProfilePage />
                    </ProtectedRoute>
                ),
            },
            {
                path: "students/:id/edit",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.STUDENTS_EDIT}>
                        <StudentFormPage />
                    </ProtectedRoute>
                ),
            },
            {
                path: "admissions",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.ADMISSIONS_VIEW}>
                        <AdmissionsPage />
                    </ProtectedRoute>
                ),
            },
            {
                path: "academics",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.ACADEMICS_VIEW}>
                        <AcademicsPage />
                    </ProtectedRoute>
                ),
            },
            {
                path: "teachers",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.EMPLOYEES_VIEW}>
                        <EmployeesPage type="teacher" />
                    </ProtectedRoute>
                ),
            },
            {
                path: "teachers/new",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.EMPLOYEES_MANAGE}>
                        <EmployeeFormPage type="teacher" />
                    </ProtectedRoute>
                ),
            },
            {
                path: "teachers/:id",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.EMPLOYEES_VIEW}>
                        <EmployeeProfilePage type="teacher" />
                    </ProtectedRoute>
                ),
            },
            {
                path: "teachers/:id/edit",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.EMPLOYEES_MANAGE}>
                        <EmployeeFormPage type="teacher" />
                    </ProtectedRoute>
                ),
            },
            {
                path: "staff",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.EMPLOYEES_VIEW}>
                        <EmployeesPage type="staff" />
                    </ProtectedRoute>
                ),
            },
            {
                path: "staff/new",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.EMPLOYEES_MANAGE}>
                        <EmployeeFormPage type="staff" />
                    </ProtectedRoute>
                ),
            },
            {
                path: "staff/:id",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.EMPLOYEES_VIEW}>
                        <EmployeeProfilePage type="staff" />
                    </ProtectedRoute>
                ),
            },
            {
                path: "staff/:id/edit",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.EMPLOYEES_MANAGE}>
                        <EmployeeFormPage type="staff" />
                    </ProtectedRoute>
                ),
            },
            {
                path: "employee-attendance",
                element: (
                    <ProtectedRoute
                        permission={PERMISSIONS.EMPLOYEES_ATTENDANCE}
                    >
                        <EmployeeAttendancePage />
                    </ProtectedRoute>
                ),
            },
            {
                path: "users",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.USERS_VIEW}>
                        <UsersPage />
                    </ProtectedRoute>
                ),
            },
            {
                path: "roles",
                element: (
                    <ProtectedRoute permission={PERMISSIONS.ROLES_VIEW}>
                        <RolesPage />
                    </ProtectedRoute>
                ),
            },
            { path: "*", element: <NotFoundPage /> },
        ],
    },
]);
