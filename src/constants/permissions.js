export const PERMISSIONS = {
    DASHBOARD_VIEW: "dashboard.view",
    USERS_VIEW: "users.view",
    USERS_MANAGE: "users.manage",
    ROLES_VIEW: "roles.view",
    ROLES_MANAGE: "roles.manage",
    STUDENTS_VIEW: "students.view",
    STUDENTS_EDIT: "students.edit",
    MEDICAL_VIEW: "medical.view",
    ADMISSIONS_VIEW: "admissions.view",
    ADMISSIONS_MANAGE: "admissions.manage",
    EMPLOYEES_VIEW: "employees.view",
    EMPLOYEES_MANAGE: "employees.manage",
    EMPLOYEES_ATTENDANCE: "employees.attendance",
    ACADEMICS_VIEW: "academics.view",
    ACADEMICS_MANAGE: "academics.manage",
    ATTENDANCE_ENTRY: "attendance.entry",
    DISCIPLINE_VIEW: "discipline.view",
    DISCIPLINE_CREATE: "discipline.create",
    PARENTS_NOTIFY: "parents.notify",
    SALAH_VIEW: "salah.view",
    SALAH_ENTRY: "salah.entry",
    HIFZ_VIEW: "hifz.view",
    HIFZ_CREATE: "hifz.create",
    HIFZ_EDIT: "hifz.edit",
    HOSTEL_INOUT: "hostel.inout",
    FINANCE_VIEW: "finance.view",
    REPORTS_DOWNLOAD: "reports.download",
};

export const ALL_PERMISSIONS = Object.values(PERMISSIONS);
export const permissionGroup = (id) => id.split(".")[0];
export const permissionLabelKey = (id) => `perm.${id.replace(".", "_")}`;

export const PERMISSION_GROUPS = [
    ...new Set(ALL_PERMISSIONS.map(permissionGroup)),
].map((group) => ({
    group,
    permissions: ALL_PERMISSIONS.filter((p) => permissionGroup(p) === group),
}));
