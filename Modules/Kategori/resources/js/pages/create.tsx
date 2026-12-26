import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { KategoriForm, type KategoriFormData } from '../components/kategori-form';

type CreateProps = {
    jenisList: string[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Kategori Sampah', href: '/kategori' },
    { title: 'Tambah Kategori', href: '/kategori/create' },
];

export default function Create({ jenisList }: CreateProps) {
    const { data, setData, post, processing, errors } = useForm<KategoriFormData>({
        nama: '',
        jenis: '',
        deskripsi: '',
        warna: '#10b981',
        poin_reward: 10,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        post('/kategori');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Kategori Sampah" />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <div>
                    <h1 className="text-xl font-semibold">Tambah Kategori Sampah</h1>
                    <p className="text-sm text-muted-foreground">
                        Tambahkan jenis klasifikasi sampah baru ke dalam sistem CleanHub.
                    </p>
                </div>
                <KategoriForm
                    data={data}
                    errors={errors}
                    processing={processing}
                    jenisList={jenisList}
                    submitLabel="Simpan Kategori"
                    setData={setData}
                    onSubmit={submit}
                />
            </div>
        </AppLayout>
    );
}
