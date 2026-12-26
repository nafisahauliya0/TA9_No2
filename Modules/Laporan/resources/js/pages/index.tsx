import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    Clock,
    FileImage,
    FileText,
    LoaderCircle,
    Pencil,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { AlertMessage } from '@/components/alert-message';
import { ConfirmDialog } from '@/components/confirm-dialog';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { http, HttpError } from '@/lib/http';
import type { ValidationErrors } from '@/lib/http';
import type { BreadcrumbItem } from '@/types';

type Kategori = {
    id: number;
    nama: string;
    jenis: string;
    warna: string;
};

type Laporan = {
    id: number;
    judul: string;
    kategori_id: number;
    kategori?: Kategori;
    nama_pelapor: string;
    no_hp: string;
    lokasi: string;
    status: 'Menunggu' | 'Diproses' | 'Selesai';
    deskripsi: string;
    berkas: string | null;
    nama_berkas: string | null;
    berkas_url: string | null;
    created_at?: string;
};

type FormFields = {
    judul: string;
    kategori_id: string | number;
    nama_pelapor: string;
    no_hp: string;
    lokasi: string;
    status: string;
    deskripsi: string;
};

type Message = { type: 'success' | 'error'; text: string } | null;

const emptyForm: FormFields = {
    judul: '',
    kategori_id: '',
    nama_pelapor: '',
    no_hp: '',
    lokasi: '',
    status: 'Menunggu',
    deskripsi: '',
};

const urls = {
    data: '/laporan/data',
    store: '/laporan',
    edit: (id: number) => `/laporan/${id}/edit`,
    update: (id: number) => `/laporan/${id}`,
    destroy: (id: number) => `/laporan/${id}`,
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Laporan Kebersihan', href: '/laporan' }];

function FileLink({ url, name }: { url: string | null; name: string | null }) {
    if (!url) {
        return <span className="text-muted-foreground">-</span>;
    }
    const Icon = name?.toLowerCase().endsWith('.pdf') ? FileText : FileImage;
    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline text-xs"
        >
            <Icon className="size-3.5" />
            <span className="max-w-[120px] truncate">{name ?? 'Lihat berkas'}</span>
        </a>
    );
}

function StatusBadge({ status }: { status: string }) {
    if (status === 'Selesai') {
        return (
            <Badge className="bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 border-emerald-200">
                <CheckCircle2 className="mr-1 size-3" /> Selesai
            </Badge>
        );
    }
    if (status === 'Diproses') {
        return (
            <Badge className="bg-blue-500/15 text-blue-700 hover:bg-blue-500/25 border-blue-200">
                <Clock className="mr-1 size-3" /> Diproses
            </Badge>
        );
    }
    return (
        <Badge className="bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 border-amber-200">
            <AlertCircle className="mr-1 size-3" /> Menunggu
        </Badge>
    );
}

export default function Index({ kategoris }: { kategoris: Kategori[] }) {
    const [records, setRecords] = useState<Laporan[]>([]);
    const [loading, setLoading] = useState(true);
    const [keyword, setKeyword] = useState('');
    const [message, setMessage] = useState<Message>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<Laporan | null>(null);
    const [form, setForm] = useState<FormFields>(emptyForm);
    const [file, setFile] = useState<File | null>(null);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [errors, setErrors] = useState<ValidationErrors>({});
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<Laporan | null>(null);
    const [processingDelete, setProcessingDelete] = useState(false);

    const showError = (error: unknown, fallback: string) => {
        const text = error instanceof HttpError ? error.data?.message ?? fallback : fallback;
        setMessage({ type: 'error', text });
    };

    const loadData = async () => {
        setLoading(true);
        try {
            setRecords(await http<Laporan[]>(urls.data));
        } catch (error) {
            showError(error, 'Gagal memuat data laporan.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filtered = useMemo(() => {
        const q = keyword.trim().toLowerCase();
        if (q === '') {
            return records;
        }
        return records.filter((item) =>
            [
                item.judul,
                item.kategori?.nama ?? '',
                item.nama_pelapor,
                item.no_hp,
                item.lokasi,
                item.status,
                item.deskripsi,
            ].some((value) => value.toLowerCase().includes(q)),
        );
    }, [records, keyword]);

    const resetFileAndErrors = () => {
        setFile(null);
        setFileInputKey((key) => key + 1);
        setErrors({});
    };

    const openCreate = () => {
        setEditing(null);
        setForm({
            ...emptyForm,
            kategori_id: kategoris.length > 0 ? kategoris[0].id : '',
        });
        resetFileAndErrors();
        setDialogOpen(true);
    };

    const openEdit = async (id: number) => {
        try {
            const data = await http<Laporan>(urls.edit(id));
            setEditing(data);
            setForm({
                judul: data.judul,
                kategori_id: data.kategori_id,
                nama_pelapor: data.nama_pelapor,
                no_hp: data.no_hp,
                lokasi: data.lokasi,
                status: data.status,
                deskripsi: data.deskripsi,
            });
            resetFileAndErrors();
            setDialogOpen(true);
        } catch (error) {
            showError(error, 'Data laporan tidak ditemukan.');
        }
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setForm({ ...form, [event.target.name]: event.target.value });
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setSaving(true);
        setErrors({});

        const formData = new FormData();
        Object.entries(form).forEach(([key, value]) => formData.append(key, String(value)));

        if (file) {
            formData.append('berkas', file);
        }

        if (editing) {
            formData.append('_method', 'PUT');
        }

        try {
            const result = await http<{ success: string }>(editing ? urls.update(editing.id) : urls.store, {
                method: 'POST',
                body: formData,
            });
            setDialogOpen(false);
            setMessage({ type: 'success', text: result.success });
            await loadData();
        } catch (error) {
            if (error instanceof HttpError && error.status === 422) {
                setErrors(error.data?.errors ?? {});
            } else {
                showError(error, 'Terjadi kesalahan saat memproses laporan.');
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) {
            return;
        }

        setProcessingDelete(true);
        try {
            const result = await http<{ success: string }>(urls.destroy(deleting.id), { method: 'DELETE' });
            setMessage({ type: 'success', text: result.success });
            await loadData();
        } catch (error) {
            showError(error, 'Laporan gagal dihapus.');
        } finally {
            setProcessingDelete(false);
            setDeleting(null);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Laporan Kebersihan Lingkungan" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h1 className="flex items-center gap-2 text-xl font-semibold">
                            Laporan Kebersihan Sampah <Badge variant="secondary">{records.length}</Badge>
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Seluruh operasi tambah, edit, hapus, dan upload bukti berjalan dengan AJAX tanpa memuat ulang halaman.
                        </p>
                    </div>
                    <Button onClick={openCreate}>
                        <Plus /> Tambah Laporan
                    </Button>
                </div>

                <AlertMessage
                    type={message?.type ?? 'success'}
                    message={message?.text}
                    onClose={() => setMessage(null)}
                />

                <div className="relative max-w-sm">
                    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={keyword}
                        onChange={(event) => setKeyword(event.target.value)}
                        placeholder="Cari judul, pelapor, lokasi..."
                        className="pl-9"
                    />
                </div>

                <div className="overflow-x-auto rounded-xl border bg-card">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Judul Laporan</th>
                                <th className="px-4 py-3 font-medium">Kategori</th>
                                <th className="px-4 py-3 font-medium">Pelapor</th>
                                <th className="px-4 py-3 font-medium">No HP</th>
                                <th className="px-4 py-3 font-medium">Lokasi</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3 font-medium">Foto Bukti</th>
                                <th className="px-4 py-3 text-right font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (
                                <tr>
                                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                                        <LoaderCircle className="mx-auto size-5 animate-spin" />
                                    </td>
                                </tr>
                            )}
                            {!loading && filtered.length === 0 && (
                                <tr>
                                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                                        {records.length === 0 ? 'Belum ada data laporan kebersihan.' : 'Data laporan tidak ditemukan.'}
                                    </td>
                                </tr>
                            )}
                            {!loading &&
                                filtered.map((item, index) => (
                                    <tr key={item.id} className="border-t">
                                        <td className="px-4 py-3">{index + 1}</td>
                                        <td className="px-4 py-3 font-medium max-w-[200px] truncate" title={item.judul}>
                                            {item.judul}
                                        </td>
                                        <td className="px-4 py-3">
                                            {item.kategori ? (
                                                <Badge
                                                    variant="outline"
                                                    style={{ borderColor: item.kategori.warna, color: item.kategori.warna }}
                                                >
                                                    {item.kategori.nama}
                                                </Badge>
                                            ) : (
                                                '-'
                                            )}
                                        </td>
                                        <td className="px-4 py-3">{item.nama_pelapor}</td>
                                        <td className="px-4 py-3">{item.no_hp}</td>
                                        <td className="px-4 py-3 max-w-[150px] truncate" title={item.lokasi}>
                                            {item.lokasi}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={item.status} />
                                        </td>
                                        <td className="px-4 py-3">
                                            <FileLink url={item.berkas_url} name={item.nama_berkas} />
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Button size="sm" variant="outline" onClick={() => openEdit(item.id)}>
                                                    <Pencil className="size-4" /> Edit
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
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Dialog Form Tambah / Edit AJAX */}
            <Dialog open={dialogOpen} onOpenChange={(open) => !saving && setDialogOpen(open)}>
                <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                    <form onSubmit={handleSubmit} noValidate className="space-y-4">
                        <DialogHeader>
                            <DialogTitle>{editing ? 'Edit Laporan Kebersihan' : 'Tambah Laporan Kebersihan'}</DialogTitle>
                            <DialogDescription>
                                Lengkapi formulir laporan kebersihan sampah beserta bukti foto pendukung.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-2">
                            <Label htmlFor="judul">
                                Judul Laporan <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="judul"
                                name="judul"
                                value={form.judul}
                                onChange={handleChange}
                                placeholder="Contoh: Tumpukan Sampah Plastik di Jl. Telekomunikasi"
                                aria-invalid={!!errors.judul}
                            />
                            <InputError message={errors.judul?.[0]} />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="kategori_id">
                                    Kategori Sampah <span className="text-red-500">*</span>
                                </Label>
                                <select
                                    id="kategori_id"
                                    name="kategori_id"
                                    value={form.kategori_id}
                                    onChange={handleChange}
                                    className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs"
                                    aria-invalid={!!errors.kategori_id}
                                >
                                    <option value="">Pilih Kategori</option>
                                    {kategoris.map((kat) => (
                                        <option key={kat.id} value={kat.id}>
                                            {kat.nama} ({kat.jenis})
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.kategori_id?.[0]} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="status">
                                    Status Laporan <span className="text-red-500">*</span>
                                </Label>
                                <select
                                    id="status"
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                    className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs"
                                >
                                    <option value="Menunggu">Menunggu</option>
                                    <option value="Diproses">Diproses</option>
                                    <option value="Selesai">Selesai</option>
                                </select>
                                <InputError message={errors.status?.[0]} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="nama_pelapor">
                                    Nama Pelapor <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="nama_pelapor"
                                    name="nama_pelapor"
                                    value={form.nama_pelapor}
                                    onChange={handleChange}
                                    placeholder="Nama lengkap"
                                    aria-invalid={!!errors.nama_pelapor}
                                />
                                <InputError message={errors.nama_pelapor?.[0]} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="no_hp">
                                    No HP <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="no_hp"
                                    name="no_hp"
                                    value={form.no_hp}
                                    onChange={handleChange}
                                    placeholder="081234567890"
                                    aria-invalid={!!errors.no_hp}
                                />
                                <InputError message={errors.no_hp?.[0]} />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="lokasi">
                                Lokasi Tempat Sampah <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="lokasi"
                                name="lokasi"
                                value={form.lokasi}
                                onChange={handleChange}
                                placeholder="Contoh: Depan Gerbang Utama Kampus"
                                aria-invalid={!!errors.lokasi}
                            />
                            <InputError message={errors.lokasi?.[0]} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="deskripsi">
                                Deskripsi Kondisi <span className="text-red-500">*</span>
                            </Label>
                            <textarea
                                id="deskripsi"
                                name="deskripsi"
                                rows={3}
                                value={form.deskripsi}
                                onChange={handleChange}
                                placeholder="Jelaskan kondisi tumpukan sampah atau kebutuhan armada kebersihan..."
                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                aria-invalid={!!errors.deskripsi}
                            />
                            <InputError message={errors.deskripsi?.[0]} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="berkas">
                                Bukti Foto Sampah {!editing && <span className="text-red-500">*</span>}
                            </Label>
                            <Input
                                key={fileInputKey}
                                id="berkas"
                                type="file"
                                accept=".jpg,.jpeg,.png,.pdf"
                                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                                aria-invalid={!!errors.berkas}
                            />
                            <p className="text-xs text-muted-foreground">
                                Format jpg, jpeg, png, atau pdf, maksimal 2 MB.
                                {editing && ' Kosongkan jika tidak ingin mengganti bukti foto.'}
                            </p>
                            {editing?.berkas_url && (
                                <p className="text-xs">
                                    Berkas saat ini: <FileLink url={editing.berkas_url} name={editing.nama_berkas} />
                                </p>
                            )}
                            <InputError message={errors.berkas?.[0]} />
                        </div>

                        <DialogFooter className="gap-2">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => setDialogOpen(false)}
                                disabled={saving}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={saving}>
                                {saving && <LoaderCircle className="animate-spin" />}
                                {saving ? 'Menyimpan...' : 'Simpan Laporan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={deleting !== null}
                description={`Yakin ingin menghapus laporan "${deleting?.judul}" beserta foto buktinya?`}
                processing={processingDelete}
                onConfirm={handleDelete}
                onOpenChange={(open) => !open && setDeleting(null)}
            />
        </AppLayout>
    );
}
