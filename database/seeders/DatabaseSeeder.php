<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Modules\Kategori\Models\Kategori;
use Modules\Laporan\Models\Laporan;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Akun Admin dan User
        User::factory()->admin()->create([
            'name' => 'Administrator CleanHub',
            'email' => 'admin@example.com',
            'password' => 'password',
        ]);

        User::factory()->create([
            'name' => 'User Biasa CleanHub',
            'email' => 'user@example.com',
            'password' => 'password',
            'role' => UserRole::User,
        ]);

        // 2. Kategori Sampah CleanHub (CRUD Inertia)
        $kategoriPlastik = Kategori::create([
            'nama' => 'Plastik & Botol Kemasan',
            'jenis' => 'Anorganik',
            'deskripsi' => 'Botol PET, kresek, dan wadah plastik bersih yang dapat didaur ulang.',
            'warna' => '#3b82f6',
            'poin_reward' => 15,
        ]);

        $kategoriKertas = Kategori::create([
            'nama' => 'Kertas & Karton Kardus',
            'jenis' => 'Anorganik',
            'deskripsi' => 'Kertas HVS, majalah, koran, dan kardus kering yang telah dilipat rapi.',
            'warna' => '#f59e0b',
            'poin_reward' => 10,
        ]);

        $kategoriOrganik = Kategori::create([
            'nama' => 'Sisa Makanan & Sayuran',
            'jenis' => 'Organik',
            'deskripsi' => 'Kulit buah, sisa sayuran, dan dedaunan untuk bahan kompos ramah lingkungan.',
            'warna' => '#10b981',
            'poin_reward' => 20,
        ]);

        $kategoriB3 = Kategori::create([
            'nama' => 'Baterai & Komponen Elektronik',
            'jenis' => 'B3',
            'deskripsi' => 'Limbah beracun dan berbahaya seperti baterai, lampu neon, dan kabel.',
            'warna' => '#ef4444',
            'poin_reward' => 30,
        ]);

        $kategoriResidu = Kategori::create([
            'nama' => 'Sampah Residu & Popok',
            'jenis' => 'Residu',
            'deskripsi' => 'Sampah yang sulit didaur ulang dan harus diproses di TPA akhir.',
            'warna' => '#6b7280',
            'poin_reward' => 5,
        ]);

        // 3. Sample Laporan Kebersihan CleanHub (CRUD AJAX)
        Laporan::create([
            'judul' => 'Tumpukan Sampah Plastik di Selasar Gedung Kuliah',
            'kategori_id' => $kategoriPlastik->id,
            'nama_pelapor' => 'Ahmad Fauzi',
            'no_hp' => '081234567891',
            'lokasi' => 'Depan Gedung A Lantai 1',
            'status' => 'Menunggu',
            'deskripsi' => 'Banyak botol plastik minuman kemasan menumpuk di dekat tangga darurat.',
            'berkas' => null,
            'nama_berkas' => null,
        ]);

        Laporan::create([
            'judul' => 'Kardus Bekas Pengemasan Logistik Kampus',
            'kategori_id' => $kategoriKertas->id,
            'nama_pelapor' => 'Siti Nurhaliza',
            'no_hp' => '082198765432',
            'lokasi' => 'Area Belakang Laboratorium Komputer',
            'status' => 'Diproses',
            'deskripsi' => 'Kardus kemasan barang praktikum butuh diangkut armada pengolah kertas.',
            'berkas' => null,
            'nama_berkas' => null,
        ]);

        Laporan::create([
            'judul' => 'Pembersihan Sampah Daun Kering di Lapangan',
            'kategori_id' => $kategoriOrganik->id,
            'nama_pelapor' => 'Budi Santoso',
            'no_hp' => '085712349876',
            'lokasi' => 'Lapangan Olahraga Utama',
            'status' => 'Selesai',
            'deskripsi' => 'Pembersihan daun gugur telah selesai dan disalurkan ke unit komposting.',
            'berkas' => null,
            'nama_berkas' => null,
        ]);
    }
}
