import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { KategoriForm, type KategoriFormData } from '../components/kategori-form';
import type { KategoriItem } from './index';

type EditProps = {
    kategori: KategoriItem;
    jenisList: string[];
};

export default function Edit({ kategori, jenisList }: EditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Kategori Sampah', href: '/kategori' },
        { title: 'Edit Kategori', href: `/kategori/${kategori.id}/edit` },
    ];

    const { data, setData, put, processing, errors } = useForm<KategoriFormData>({
        nama: kategori.nama,
        jenis: kategori.jenis,
        deskripsi: kategori.deskripsi,
        warna: kategori.warna,
        poin_reward: kategori.poin_reward,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        put(`/kategori/${kategori.id}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Kategori - ${kategori.nama}`} />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div>
                    <h1 className="text-xl font-semibold">Edit Kategori Sampah</h1>
                    <p className="text-sm text-muted-foreground">Perbarui data kategori &ldquo;{kategori.nama}&rdquo;.</p>
                </div>
                <KategoriForm
                    data={data}
                    errors={errors}
                    processing={processing}
                    jenisList={jenisList}
                    isEdit
                    submitLabel="Simpan Perubahan"
                    setData={setData}
                    onSubmit={submit}
                />
            </div>
        </AppLayout>
    );
}
