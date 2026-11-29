import { Link } from "react-router-dom";
import {
    BookMarked,
    Briefcase,
    Building2,
    GraduationCap,
    Home,
    LogIn,
    Presentation,
    UserCheck,
    UserX,
    Users,
} from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { useLanguage } from "../../../contexts/LanguageContext.jsx";
import { NAV_ITEMS } from "../../../constants/navigation.js";
import { PERMISSIONS } from "../../../constants/permissions.js";
import Card from "../../../components/ui/Card.jsx";
import LoginActivityChart from "../components/LoginActivityChart.jsx";
import RecentActivity from "../components/RecentActivity.jsx";
import StatCard from "../components/StatCard.jsx";
import UsersByRoleChart from "../components/UsersByRoleChart.jsx";
import { PLANNED_STATS } from "../config/plannedStats.js";
import { useDashboard } from "../hooks/useDashboard.js";
import { useEmployeeStats } from "../hooks/useEmployeeStats.js";
import { useStudentStats } from "../hooks/useStudentStats.js";

export default function DashboardPage() {
    const { t } = useLanguage();
    const { user, can } = useAuth();
    const canSeeUsers = can(PERMISSIONS.USERS_VIEW);
    const { data, loading, error } = useDashboard(canSeeUsers);
    const canSeeStudents = can(PERMISSIONS.STUDENTS_VIEW);
    const stats = useStudentStats(canSeeStudents);

    const canSeeEmployees = can(PERMISSIONS.EMPLOYEES_VIEW);
    const emp = useEmployeeStats(canSeeEmployees);
    const empAttendance = emp.data?.attendanceToday ?? null;

    const quickLinks = NAV_ITEMS.filter(
        (i) => i.ready && i.to !== "/" && can(i.permission),
    );
    const planned = PLANNED_STATS.filter((s) => can(s.permission));

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">
                    {t("dashboard.welcome")}, {user.fullName}
                </h1>
                <p className="mt-1 text-text-secondary">
                    {t("dashboard.subtitle")}
                </p>
            </div>

            {canSeeUsers && (
                <section aria-labelledby="overview-title" className="space-y-4">
                    <h2 id="overview-title" className="text-lg font-semibold">
                        {t("dashboard.overview")}
                    </h2>

                    {error ?
                        <p
                            role="alert"
                            className="rounded-panel border border-danger p-4 text-sm text-danger"
                        >
                            {t("errors.loadFailed")}
                        </p>
                    :   <>
                            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                                <StatCard
                                    icon={Users}
                                    label={t("dashboard.totalUsers")}
                                    value={data?.total}
                                    loading={loading}
                                />
                                <StatCard
                                    icon={UserCheck}
                                    label={t("dashboard.activeUsers")}
                                    value={data?.active}
                                    loading={loading}
                                />
                                <StatCard
                                    icon={UserX}
                                    label={t("dashboard.suspendedUsers")}
                                    value={data?.suspended}
                                    loading={loading}
                                />
                                <StatCard
                                    icon={LogIn}
                                    label={t("dashboard.loginsToday")}
                                    value={data?.loginsToday}
                                    loading={loading}
                                />
                            </div>

                            <div className="grid gap-4 lg:grid-cols-2">
                                <Card>
                                    <h3 className="mb-3 font-semibold">
                                        {t("dashboard.usersByRole")}
                                    </h3>
                                    {loading ?
                                        <div className="h-40 animate-pulse rounded bg-border" />
                                    :   <UsersByRoleChart data={data.byRole} />}
                                </Card>
                                <Card>
                                    <h3 className="mb-3 font-semibold">
                                        {t("dashboard.loginActivity")}
                                    </h3>
                                    {loading ?
                                        <div className="h-40 animate-pulse rounded bg-border" />
                                    :   <LoginActivityChart
                                            data={data.perDay}
                                        />
                                    }
                                </Card>
                            </div>

                            <Card>
                                <h3 className="mb-3 font-semibold">
                                    {t("dashboard.recentActivity")}
                                </h3>
                                {loading ?
                                    <div className="h-24 animate-pulse rounded bg-border" />
                                :   <RecentActivity items={data.recent} />}
                            </Card>
                        </>
                    }
                </section>
            )}

            {canSeeStudents && (
                <section aria-labelledby="students-title" className="space-y-3">
                    <h2 id="students-title" className="text-lg font-semibold">
                        {t("dashboard.studentsTitle")}
                    </h2>
                    {stats.error ?
                        <p
                            role="alert"
                            className="rounded-panel border border-danger p-4 text-sm text-danger"
                        >
                            {t("errors.loadFailed")}
                        </p>
                    :   <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            <StatCard
                                icon={GraduationCap}
                                label={t("dashboard.totalStudents")}
                                value={stats.data?.total}
                                loading={stats.loading}
                            />
                            <StatCard
                                icon={Building2}
                                label={t("dashboard.residentialStudents")}
                                value={stats.data?.residential}
                                loading={stats.loading}
                            />
                            <StatCard
                                icon={Home}
                                label={t("dashboard.dayStudents")}
                                value={stats.data?.day}
                                loading={stats.loading}
                            />
                            <StatCard
                                icon={BookMarked}
                                label={t("dashboard.hifzEnrolled")}
                                value={stats.data?.hifz}
                                loading={stats.loading}
                            />
                        </div>
                    }
                </section>
            )}

            {canSeeEmployees && (
                <section
                    aria-labelledby="employees-title"
                    className="space-y-3"
                >
                    <h2 id="employees-title" className="text-lg font-semibold">
                        {t("dashboard.employeesTitle")}
                    </h2>
                    {emp.error ?
                        <p
                            role="alert"
                            className="rounded-panel border border-danger p-4 text-sm text-danger"
                        >
                            {t("errors.loadFailed")}
                        </p>
                    :   <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            <StatCard
                                icon={Presentation}
                                label={t("dashboard.activeTeachers")}
                                value={emp.data?.teachers}
                                loading={emp.loading}
                            />
                            <StatCard
                                icon={Briefcase}
                                label={t("dashboard.activeStaff")}
                                value={emp.data?.staff}
                                loading={emp.loading}
                            />
                            {(emp.loading || empAttendance) && (
                                <>
                                    <StatCard
                                        icon={UserCheck}
                                        label={t("dashboard.presentToday")}
                                        value={
                                            (
                                                empAttendance &&
                                                empAttendance.marked > 0
                                            ) ?
                                                empAttendance.present
                                            :   null
                                        }
                                        hint={
                                            (
                                                empAttendance &&
                                                empAttendance.marked === 0
                                            ) ?
                                                t("dashboard.notRecorded")
                                            :   undefined
                                        }
                                        loading={emp.loading}
                                    />
                                    <StatCard
                                        icon={UserX}
                                        label={t("dashboard.absentToday")}
                                        value={
                                            (
                                                empAttendance &&
                                                empAttendance.marked > 0
                                            ) ?
                                                empAttendance.absent
                                            :   null
                                        }
                                        hint={
                                            (
                                                empAttendance &&
                                                empAttendance.marked === 0
                                            ) ?
                                                t("dashboard.notRecorded")
                                            :   undefined
                                        }
                                        loading={emp.loading}
                                    />
                                </>
                            )}
                        </div>
                    }
                </section>
            )}

            {quickLinks.length > 0 && (
                <section aria-labelledby="links-title" className="space-y-3">
                    <h2 id="links-title" className="text-lg font-semibold">
                        {t("dashboard.quickLinks")}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                        {quickLinks.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.key}
                                    to={item.to}
                                    className="inline-flex items-center gap-2 rounded-control border border-border bg-card px-3 py-2 text-sm font-medium hover:bg-primary-soft"
                                >
                                    <Icon size={16} aria-hidden />{" "}
                                    {t(`nav.${item.key}`)}
                                </Link>
                            );
                        })}
                    </div>
                </section>
            )}

            {planned.length > 0 && (
                <section aria-labelledby="planned-title" className="space-y-3">
                    <h2 id="planned-title" className="text-lg font-semibold">
                        {t("dashboard.upcoming")}
                    </h2>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        {planned.map((s) => (
                            <StatCard
                                key={s.key}
                                icon={s.icon}
                                label={t(`dashboard.stats.${s.key}`)}
                                value={null}
                                hint={`${t("dashboard.comingPhase")} ${s.phase}`}
                            />
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
