<?php

namespace Modules\Kategori\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Kategori\Http\Requests\StoreKategoriRequest;
use Modules\Kategori\Http\Requests\UpdateKategoriRequest;
use Modules\Kategori\Models\Kategori;

class KategoriController extends Controller
{
    /**
     * Display a listing of categories with search and filtering.
     */
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $jenis = $request->string('jenis')->trim()->toString();

        $kategoris = Kategori::query()
            ->when($search !== '', function (Builder $query) use ($search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('nama', 'like', "%{$search}%")
                        ->orWhere('deskripsi', 'like', "%{$search}%");
                });
            })
            ->when($jenis !== '', fn (Builder $query) => $query->where('jenis', $jenis))
            ->withCount('laporans')
            ->orderBy('nama')
            ->paginate(8)
            ->withQueryString();

        return Inertia::render('Kategori::index', [
            'kategoris' => $kategoris,
            'filters' => [
                'search' => $search,
                'jenis' => $jenis,
            ],
            'jenisList' => ['Organik', 'Anorganik', 'B3', 'Residu'],
        ]);
    }

    /**
     * Show the form for creating a new category.
     */
    public function create(): Response
    {
        return Inertia::render('Kategori::create', [
            'jenisList' => ['Organik', 'Anorganik', 'B3', 'Residu'],
        ]);
    }

    /**
     * Store a newly created category.
     */
    public function store(StoreKategoriRequest $request): RedirectResponse
    {
        Kategori::create($request->validated());

        return redirect()->route('kategori.index')->with('success', 'Kategori sampah berhasil ditambahkan.');
    }

    /**
     * Show the form for editing the specified category.
     */
    public function edit(Kategori $kategori): Response
    {
        return Inertia::render('Kategori::edit', [
            'kategori' => $kategori,
            'jenisList' => ['Organik', 'Anorganik', 'B3', 'Residu'],
        ]);
    }

    /**
     * Update the specified category.
     */
    public function update(UpdateKategoriRequest $request, Kategori $kategori): RedirectResponse
    {
        $kategori->update($request->validated());

        return redirect()->route('kategori.index')->with('success', 'Kategori sampah berhasil diperbarui.');
    }

    /**
     * Remove the specified category.
     */
    public function destroy(Kategori $kategori): RedirectResponse
    {
        $kategori->delete();

        return redirect()->route('kategori.index')->with('success', 'Kategori sampah berhasil dihapus.');
    }
}
