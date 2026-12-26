<?php

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Kategori\Models\Kategori;
use Modules\Laporan\Models\Laporan;

beforeEach(function () {
    Storage::fake('public');
    $this->actingAs(User::factory()->create());
});

function dataLaporan(array $overrides = []): array
{
    $kategori = Kategori::first() ?? Kategori::factory()->create();

    return [
        'judul' => 'Sampah Menumpuk di Depan Kantin',
        'kategori_id' => $kategori->id,
        'nama_pelapor' => 'Budi Pratama',
        'no_hp' => '081234567890',
        'lokasi' => 'Area Belakang Kantin Timur',
        'status' => 'Menunggu',
        'deskripsi' => 'Perlu penanganan segera oleh petugas kebersihan.',
        ...$overrides,
    ];
}

test('index renders the react page of the module', function () {
    $this->get('/laporan')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Laporan::index', false));
});

test('data endpoint returns reports as json', function () {
    $kategori = Kategori::factory()->create();
    Laporan::factory()->count(3)->create(['kategori_id' => $kategori->id]);

    $this->getJson('/laporan/data')->assertOk()->assertJsonCount(3);
});

test('store returns 422 when the form is empty', function () {
    $this->postJson('/laporan', [])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['judul', 'kategori_id', 'nama_pelapor', 'no_hp', 'lokasi', 'status', 'deskripsi', 'berkas']);
});

test('store saves the data and the uploaded file', function () {
    $this->postJson('/laporan', dataLaporan([
        'berkas' => UploadedFile::fake()->image('bukti_sampah.png'),
    ]))->assertOk()->assertJson(['success' => 'Laporan kebersihan berhasil dikirim.']);

    $laporan = Laporan::first();
    expect($laporan->nama_berkas)->toBe('bukti_sampah.png');
    Storage::disk('public')->assertExists($laporan->berkas);
});

test('zip file is rejected', function () {
    $this->postJson('/laporan', dataLaporan([
        'berkas' => UploadedFile::fake()->create('bukti.zip', 100),
    ]))->assertStatus(422)->assertJsonValidationErrors('berkas');
});

test('update replaces the old file', function () {
    $this->postJson('/laporan', dataLaporan([
        'berkas' => UploadedFile::fake()->image('lama.png'),
    ]));

    $laporan = Laporan::first();
    $oldPath = $laporan->berkas;

    $this->postJson("/laporan/{$laporan->id}", dataLaporan([
        '_method' => 'PUT',
        'status' => 'Diproses',
        'berkas' => UploadedFile::fake()->create('foto_terbaru.jpg', 100, 'image/jpeg'),
    ]))->assertOk();

    Storage::disk('public')->assertMissing($oldPath);
    expect($laporan->fresh()->status)->toBe('Diproses');
});

test('destroy deletes the data and its file, unknown id returns 404', function () {
    $this->postJson('/laporan', dataLaporan([
        'berkas' => UploadedFile::fake()->image('bukti_foto.png'),
    ]));

    $laporan = Laporan::first();
    $this->deleteJson("/laporan/{$laporan->id}")->assertOk();

    Storage::disk('public')->assertMissing($laporan->berkas);
    $this->assertDatabaseMissing('laporans', ['id' => $laporan->id]);
    $this->deleteJson('/laporan/999')->assertNotFound();
});
