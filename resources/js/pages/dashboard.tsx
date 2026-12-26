import { Head, Link } from '@inertiajs/react';
import { ClipboardList, ShieldCheck, Tags, Users } from 'lucide-react';
import { useSharedProps } from '@/hooks/use-shared-props';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

type DashboardProps = {
    totalKategori: number;
    totalLaporan: number;
    totalUsers: number | null;
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }];

export default function Dashboard({ totalKategori, totalLaporan, totalUsers }: DashboardProps) {
    const { user, isAdmin } = useSharedProps();

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div className="rounded-xl border border-sidebar-border/70 p-6 dark:border-sidebar-border bg-card">
                    <h1 className="text-xl font-semibold">Selamat datang di CleanHub, {user?.name}!</h1>
                    <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                        <ShieldCheck className="size-4 text-emerald-600" />
                        Anda login sebagai <span className="font-semibold">{isAdmin ? 'Admin' : 'User'}</span>.
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Platform pemilahan sampah dan pelaporan kebersihan lingkungan berbasis arsitektur HMVC, Inertia, dan AJAX.
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <Link
                        href="/kategori"
                        className="rounded-xl border border-sidebar-border/70 p-6 transition hover:bg-accent dark:border-sidebar-border bg-card"
                    >
                        <Tags className="size-6 text-emerald-500" />
                        <p className="mt-4 text-3xl font-bold">{totalKategori}</p>
                        <p className="text-sm text-muted-foreground">Kategori Sampah (CRUD Inertia)</p>
                    </Link>

                    <Link
                        href="/laporan"
                        className="rounded-xl border border-sidebar-border/70 p-6 transition hover:bg-accent dark:border-sidebar-border bg-card"
                    >
                        <ClipboardList className="size-6 text-blue-500" />
                        <p className="mt-4 text-3xl font-bold">{totalLaporan}</p>
                        <p className="text-sm text-muted-foreground">Laporan Kebersihan (CRUD AJAX)</p>
                    </Link>

                    {isAdmin && totalUsers !== null && (
                        <Link
                            href="/admin/users"
                            className="rounded-xl border border-sidebar-border/70 p-6 transition hover:bg-accent dark:border-sidebar-border bg-card"
                        >
                            <Users className="size-6 text-purple-500" />
                            <p className="mt-4 text-3xl font-bold">{totalUsers}</p>
                            <p className="text-sm text-muted-foreground">Pengguna Terdaftar</p>
                        </Link>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
