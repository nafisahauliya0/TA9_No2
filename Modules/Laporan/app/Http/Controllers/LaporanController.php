<?php

namespace Modules\Laporan\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Kategori\Models\Kategori;
use Modules\Laporan\Http\Requests\LaporanRequest;
use Modules\Laporan\Models\Laporan;

class LaporanController extends Controller
{
    /**
     * Display the React page. Data is loaded via AJAX.
     */
    public function index(): Response
    {
        return Inertia::render('Laporan::index', [
            'kategoris' => Kategori::orderBy('nama')->get(),
        ]);
    }

    /**
     * Return all reports as JSON with category relation.
     */
    public function getData(): JsonResponse
    {
        return response()->json(
            Laporan::with('kategori')->latest()->get()
        );
    }

    /**
     * Store a newly created report together with its uploaded file.
     */
    public function store(LaporanRequest $request): JsonResponse
    {
        $data = $request->safe()->except('berkas');
        $file = $request->file('berkas');

        $data['berkas'] = $file->store('berkas_laporan', 'public');
        $data['nama_berkas'] = $file->getClientOriginalName();

        Laporan::create($data);

        return response()->json(['success' => 'Laporan kebersihan berhasil dikirim.']);
    }

    /**
     * Return a single report for the edit form.
     */
    public function edit(Laporan $laporan): JsonResponse
    {
        return response()->json($laporan->load('kategori'));
    }

    /**
     * Update the specified report. The old file is replaced only when a new one is uploaded.
     */
    public function update(LaporanRequest $request, Laporan $laporan): JsonResponse
    {
        $data = $request->safe()->except('berkas');

        if ($request->hasFile('berkas')) {
            if ($laporan->berkas) {
                Storage::disk('public')->delete($laporan->berkas);
            }

            $file = $request->file('berkas');
            $data['berkas'] = $file->store('berkas_laporan', 'public');
            $data['nama_berkas'] = $file->getClientOriginalName();
        }

        $laporan->update($data);

        return response()->json(['success' => 'Laporan kebersihan berhasil diperbarui.']);
    }

    /**
     * Remove the specified report and its uploaded file.
     */
    public function destroy(Laporan $laporan): JsonResponse
    {
        if ($laporan->berkas) {
            Storage::disk('public')->delete($laporan->berkas);
        }

        $laporan->delete();

        return response()->json(['success' => 'Laporan kebersihan berhasil dihapus.']);
    }
}
