import {
    Briefcase,
    CalendarCheck,
    ClipboardList,
    GraduationCap,
    LayoutDashboard,
    Presentation,
    School,
    ShieldCheck,
    Users,
} from "lucide-react";
import { PERMISSIONS } from "./permissions.js";

// Sidebar-এর একক উৎস। নতুন Module তৈরি হলে এখানে একটি item যোগ করলেই Sidebar ও Navbar-এর শিরোনামে আসবে।
// label: t(`nav.${key}`), গ্রুপের নাম: t(`navGroup.${key}`) (label: false হলে গ্রুপের নাম দেখানো হয় না)
export const NAV_GROUPS = [
    {
        key: "overview",
        label: false,
        items: [
            {
                key: "dashboard",
                to: "/",
                end: true,
                icon: LayoutDashboard,
                permission: PERMISSIONS.DASHBOARD_VIEW,
                ready: true,
            },
        ],
    },
    {
        key: "people",
        label: true,
        items: [
            {
                key: "students",
                to: "/students",
                icon: GraduationCap,
                permission: PERMISSIONS.STUDENTS_VIEW,
                ready: true,
            },
            {
                key: "admissions",
                to: "/admissions",
                icon: ClipboardList,
                permission: PERMISSIONS.ADMISSIONS_VIEW,
                ready: true,
            },
        ],
    },
    {
        key: "academics",
        label: true,
        items: [
            {
                key: "academics",
                to: "/academics",
                icon: School,
                permission: PERMISSIONS.ACADEMICS_VIEW,
                ready: true,
            },
        ],
    },
    {
        key: "hr",
        label: true,
        items: [
            {
                key: "teachers",
                to: "/teachers",
                icon: Presentation,
                permission: PERMISSIONS.EMPLOYEES_VIEW,
                ready: true,
            },
            {
                key: "staff",
                to: "/staff",
                icon: Briefcase,
                permission: PERMISSIONS.EMPLOYEES_VIEW,
                ready: true,
            },
            {
                key: "employeeAttendance",
                to: "/employee-attendance",
                icon: CalendarCheck,
                permission: PERMISSIONS.EMPLOYEES_ATTENDANCE,
                ready: true,
            },
        ],
    },
    {
        key: "administration",
        label: true,
        items: [
            {
                key: "users",
                to: "/users",
                icon: Users,
                permission: PERMISSIONS.USERS_VIEW,
                ready: true,
            },
            {
                key: "roles",
                to: "/roles",
                icon: ShieldCheck,
                permission: PERMISSIONS.ROLES_VIEW,
                ready: true,
            },
        ],
    },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export const findNavItem = (pathname) =>
    NAV_ITEMS.find((i) =>
        i.end ? pathname === i.to : pathname.startsWith(i.to),
    ) ?? null;
