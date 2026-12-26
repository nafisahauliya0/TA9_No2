<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Kategori\Models\Kategori;

test('authenticated user can view kategori list', function () {
    $this->actingAs(User::factory()->create())
        ->get('/kategori')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Kategori::index', false));
});

test('regular user cannot open create kategori page', function () {
    $this->actingAs(User::factory()->create())
        ->get('/kategori/create')
        ->assertForbidden();
});

test('admin can create a kategori', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->post('/kategori', [
            'nama' => 'Limbah Minyak Jelantah',
            'jenis' => 'B3',
            'deskripsi' => 'Minyak jelantah sisa dapur untuk diolah menjadi biodiesel.',
            'warna' => '#ca8a04',
            'poin_reward' => 25,
        ])
        ->assertRedirect('/kategori')
        ->assertSessionHas('success');

    $this->assertDatabaseHas('kategoris', ['nama' => 'Limbah Minyak Jelantah', 'jenis' => 'B3']);
});

test('admin can update a kategori', function () {
    $admin = User::factory()->admin()->create();
    $kategori = Kategori::factory()->create(['nama' => 'Nama Lama']);

    $this->actingAs($admin)
        ->put("/kategori/{$kategori->id}", [
            'nama' => 'Nama Baru Diperbarui',
            'jenis' => 'Organik',
            'deskripsi' => 'Deskripsi baru yang diperbarui.',
            'warna' => '#16a34a',
            'poin_reward' => 15,
        ])
        ->assertRedirect('/kategori')
        ->assertSessionHas('success');

    expect($kategori->fresh()->nama)->toBe('Nama Baru Diperbarui');
});

test('admin can delete a kategori', function () {
    $admin = User::factory()->admin()->create();
    $kategori = Kategori::factory()->create();

    $this->actingAs($admin)
        ->delete("/kategori/{$kategori->id}")
        ->assertRedirect('/kategori')
        ->assertSessionHas('success');

    $this->assertDatabaseMissing('kategoris', ['id' => $kategori->id]);
});
