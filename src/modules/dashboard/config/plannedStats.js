import { Building2, CalendarCheck, Moon, Wallet } from "lucide-react";
import { PERMISSIONS } from "../../../constants/permissions.js";

// যে Module এখনো তৈরি হয়নি তাদের কার্ড। value না থাকায় "—" দেখায়; কোনো বানানো সংখ্যা নেই।
// permission: সংবেদনশীল তথ্যের কার্ড শুধু অনুমতিপ্রাপ্ত রোলে দেখায়।
// Module তৈরি হলে এখান থেকে item সরিয়ে dashboardService-এ আসল হিসাব যোগ করবেন।
export const PLANNED_STATS = [
    {
        key: "attendanceToday",
        icon: CalendarCheck,
        phase: 7,
        permission: PERMISSIONS.STUDENTS_VIEW,
    },
    {
        key: "feesCollected",
        icon: Wallet,
        phase: 9,
        permission: PERMISSIONS.FINANCE_VIEW,
    },
    {
        key: "hostelStudents",
        icon: Building2,
        phase: 10,
        permission: PERMISSIONS.HOSTEL_INOUT,
    },
    {
        key: "salahToday",
        icon: Moon,
        phase: 12,
        permission: PERMISSIONS.SALAH_VIEW,
    },
];
