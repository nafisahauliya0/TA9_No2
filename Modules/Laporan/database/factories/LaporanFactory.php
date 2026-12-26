<?php

namespace Modules\Laporan\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\Kategori\Models\Kategori;
use Modules\Laporan\Models\Laporan;

/**
 * @extends Factory<Laporan>
 */
class LaporanFactory extends Factory
{
    protected $model = Laporan::class;

    public function definition(): array
    {
        return [
            'judul' => 'Tumpukan Sampah di ' . fake()->streetName(),
            'kategori_id' => Kategori::factory(),
            'nama_pelapor' => fake()->name(),
            'no_hp' => fake()->numerify('08##########'),
            'lokasi' => fake()->address(),
            'status' => fake()->randomElement(['Menunggu', 'Diproses', 'Selesai']),
            'deskripsi' => fake()->paragraph(2),
        ];
    }
}
