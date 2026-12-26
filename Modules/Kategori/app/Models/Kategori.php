<?php

namespace Modules\Kategori\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Modules\Kategori\Database\Factories\KategoriFactory;
use Modules\Laporan\Models\Laporan;

class Kategori extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'nama',
        'jenis',
        'deskripsi',
        'warna',
        'poin_reward',
    ];

    /**
     * Relasi ke model Laporan.
     */
    public function laporans(): HasMany
    {
        return $this->hasMany(Laporan::class, 'kategori_id');
    }

    protected static function newFactory(): KategoriFactory
    {
        return KategoriFactory::new();
    }
}
