import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Search, Tags, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { FlashMessage } from '@/components/alert-message';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSharedProps } from '@/hooks/use-shared-props';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

export type KategoriItem = {
    id: number;
    nama: string;
    jenis: string;
    deskripsi: string;
    warna: string;
    poin_reward: number;
    laporans_count?: number;
    created_at: string;
};

type PaginationLink = { url: string | null; label: string; active: boolean };

type IndexProps = {
    kategoris: {
        data: KategoriItem[];
        links: PaginationLink[];
        from: number | null;
        to: number | null;
        total: number;
    };
    filters: { search: string; jenis: string };
    jenisList: string[];
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Kategori Sampah', href: '/kategori' }];

export default function Index({ kategoris, filters, jenisList }: IndexProps) {
    const { isAdmin } = useSharedProps();
    const [search, setSearch] = useState(filters.search);
    const [deleting, setDeleting] = useState<KategoriItem | null>(null);
    const [processing, setProcessing] = useState(false);

    const applyFilters = (params: { search?: string; jenis?: string }) => {
        router.get('/kategori', { ...filters, search, ...params }, { preserveState: true, replace: true });
    };

    const handleSearch = (event: FormEvent) => {
        event.preventDefault();
        applyFilters({ search });
    };

    const handleDelete = () => {
        if (!deleting) {
            return;
        }

        router.delete(`/kategori/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => {
                setProcessing(false);
                setDeleting(null);
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kategori Sampah" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h1 className="text-xl font-semibold flex items-center gap-2">
                            <Tags className="size-5 text-emerald-600" /> Kategori Sampah
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Kelola klasifikasi sampah dan reward poin. Total {kategoris.total} kategori terdaftar.
                        </p>
                    </div>
                    {isAdmin && (
                        <Button asChild>
                            <Link href="/kategori/create">
                                <Plus /> Tambah Kategori
                            </Link>
                        </Button>
                    )}
                </div>

                <FlashMessage />

                <div className="flex flex-wrap gap-2">
                    <form onSubmit={handleSearch} className="flex flex-1 gap-2">
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Cari nama atau deskripsi..."
                            className="max-w-sm"
                        />
                        <Button type="submit" variant="secondary">
                            <Search /> Cari
                        </Button>
                    </form>
                    <select
                        value={filters.jenis}
                        onChange={(event) => applyFilters({ jenis: event.target.value })}
                        className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs"
                    >
                        <option value="">Semua jenis</option>
                        {jenisList.map((jenis) => (
                            <option key={jenis} value={jenis}>
                                {jenis}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="overflow-x-auto rounded-xl border bg-card">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Nama Kategori</th>
                                <th className="px-4 py-3 font-medium">Jenis</th>
                                <th className="px-4 py-3 font-medium">Deskripsi</th>
                                <th className="px-4 py-3 font-medium">Warna Label</th>
                                <th className="px-4 py-3 font-medium">Poin Reward</th>
                                {isAdmin && <th className="px-4 py-3 text-right font-medium">Aksi</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {kategoris.data.length === 0 && (
                                <tr>
                                    <td colSpan={isAdmin ? 7 : 6} className="px-4 py-8 text-center text-muted-foreground">
                                        Data kategori sampah tidak ditemukan.
                                    </td>
                                </tr>
                            )}
                            {kategoris.data.map((item, index) => (
                                <tr key={item.id} className="border-t">
                                    <td className="px-4 py-3">{(kategoris.from ?? 1) + index}</td>
                                    <td className="px-4 py-3 font-medium">{item.nama}</td>
                                    <td className="px-4 py-3">
                                        <Badge variant="outline">{item.jenis}</Badge>
                                    </td>
                                    <td className="px-4 py-3 max-w-xs truncate text-muted-foreground">{item.deskripsi}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <span
                                                className="inline-block size-4 rounded-full border"
                                                style={{ backgroundColor: item.warna }}
                                            />
                                            <span className="text-xs font-mono">{item.warna}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-emerald-600">+{item.poin_reward} pts</td>
                                    {isAdmin && (
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Button asChild size="sm" variant="outline">
                                                    <Link href={`/kategori/${item.id}/edit`}>
                                                        <Pencil className="size-4" /> Edit
                                                    </Link>
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => setDeleting(item)}
                                                >
                                                    <Trash2 className="size-4" /> Hapus
                                                </Button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <p className="text-muted-foreground">
                        Menampilkan {kategoris.from ?? 0}-{kategoris.to ?? 0} dari {kategoris.total} data
                    </p>
                    <div className="flex flex-wrap gap-1">
                        {kategoris.links.map((link, index) =>
                            link.url ? (
                                <Button
                                    key={index}
                                    asChild
                                    size="sm"
                                    variant={link.active ? 'default' : 'outline'}
                                >
                                    <Link href={link.url} preserveScroll>
                                        {cleanLabel(link.label)}
                                    </Link>
                                </Button>
                            ) : (
                                <Button key={index} size="sm" variant="outline" disabled>
                                    {cleanLabel(link.label)}
                                </Button>
                            ),
                        )}
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={deleting !== null}
                description={`Yakin ingin menghapus kategori "${deleting?.nama}"? Tindakan ini tidak dapat dibatalkan.`}
                processing={processing}
                onConfirm={handleDelete}
                onOpenChange={(open) => !open && setDeleting(null)}
            />
        </AppLayout>
    );
}

function cleanLabel(label: string): string {
    return label.replace('&laquo;', '«').replace('&raquo;', '»');
}
