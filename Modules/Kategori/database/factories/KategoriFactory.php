<?php

namespace Modules\Kategori\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\Kategori\Models\Kategori;

/**
 * @extends Factory<Kategori>
 */
class KategoriFactory extends Factory
{
    protected $model = Kategori::class;

    public function definition(): array
    {
        return [
            'nama' => fake()->unique()->words(2, true),
            'jenis' => fake()->randomElement(['Organik', 'Anorganik', 'B3', 'Residu']),
            'deskripsi' => fake()->sentence(8),
            'warna' => fake()->hexColor(),
            'poin_reward' => fake()->numberBetween(5, 50),
        ];
    }
}
