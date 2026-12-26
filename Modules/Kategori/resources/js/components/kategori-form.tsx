import { Link } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export type KategoriFormData = {
    nama: string;
    jenis: string;
    deskripsi: string;
    warna: string;
    poin_reward: number | string;
};

type KategoriFormProps = {
    data: KategoriFormData;
    errors: Partial<Record<keyof KategoriFormData, string>>;
    processing: boolean;
    jenisList: string[];
    isEdit?: boolean;
    submitLabel: string;
    setData: (key: keyof KategoriFormData, value: any) => void;
    onSubmit: (event: FormEvent) => void;
};

export function KategoriForm({
    data,
    errors,
    processing,
    jenisList,
    isEdit = false,
    submitLabel,
    setData,
    onSubmit,
}: KategoriFormProps) {
    return (
        <form onSubmit={onSubmit} noValidate className="max-w-xl space-y-5 rounded-xl border p-6 bg-card">
            <div className="grid gap-2">
                <Label htmlFor="nama">
                    Nama Kategori <span className="text-red-500">*</span>
                </Label>
                <Input
                    id="nama"
                    value={data.nama}
                    placeholder="Contoh: Sampah Botol Plastik"
                    onChange={(event) => setData('nama', event.target.value)}
                    autoFocus
                />
                <InputError message={errors.nama} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="jenis">
                    Jenis Sampah <span className="text-red-500">*</span>
                </Label>
                <select
                    id="jenis"
                    value={data.jenis}
                    onChange={(event) => setData('jenis', event.target.value)}
                    className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs"
                >
                    <option value="">Pilih Jenis</option>
                    {jenisList.map((jenis) => (
                        <option key={jenis} value={jenis}>
                            {jenis}
                        </option>
                    ))}
                </select>
                <InputError message={errors.jenis} />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="deskripsi">
                    Deskripsi <span className="text-red-500">*</span>
                </Label>
                <textarea
                    id="deskripsi"
                    rows={3}
                    value={data.deskripsi}
                    placeholder="Deskripsi singkat jenis sampah dan cara pemilahannya..."
                    onChange={(event) => setData('deskripsi', event.target.value)}
                    className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
                <InputError message={errors.deskripsi} />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="warna">
                        Label Warna <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex items-center gap-2">
                        <input
                            type="color"
                            id="warna_picker"
                            value={data.warna}
                            onChange={(event) => setData('warna', event.target.value)}
                            className="h-9 w-12 cursor-pointer rounded-md border border-input bg-transparent p-1"
                        />
                        <Input
                            id="warna"
                            value={data.warna}
                            onChange={(event) => setData('warna', event.target.value)}
                            placeholder="#10b981"
                        />
                    </div>
                    <InputError message={errors.warna} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="poin_reward">
                        Poin Reward <span className="text-red-500">*</span>
                    </Label>
                    <Input
                        id="poin_reward"
                        type="number"
                        min="0"
                        value={data.poin_reward}
                        onChange={(event) => setData('poin_reward', event.target.value)}
                        placeholder="10"
                    />
                    <InputError message={errors.poin_reward} />
                </div>
            </div>

            <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={processing}>
                    {processing ? 'Menyimpan...' : submitLabel}
                </Button>
                <Button asChild variant="secondary">
                    <Link href="/kategori">Batal</Link>
                </Button>
            </div>
        </form>
    );
}
