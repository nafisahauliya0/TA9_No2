<?php

namespace Modules\Laporan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LaporanRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        $laporan = $this->route('laporan');

        return [
            'judul' => ['required', 'string', 'max:255'],
            'kategori_id' => ['required', 'exists:kategoris,id'],
            'nama_pelapor' => ['required', 'string', 'max:255'],
            'no_hp' => ['required', 'string', 'regex:/^[0-9+]{8,20}$/'],
            'lokasi' => ['required', 'string', 'max:255'],
            'status' => ['required', 'string', Rule::in(['Menunggu', 'Diproses', 'Selesai'])],
            'deskripsi' => ['required', 'string'],
            'berkas' => [$laporan ? 'nullable' : 'required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'no_hp.regex' => 'No HP hanya boleh berisi angka (8-20 digit).',
            'kategori_id.required' => 'Kategori sampah wajib dipilih.',
            'kategori_id.exists' => 'Kategori sampah yang dipilih tidak valid.',
            'berkas.required' => 'Berkas bukti foto wajib diunggah.',
            'berkas.mimes' => 'Berkas harus berformat jpg, jpeg, png, atau pdf.',
            'berkas.max' => 'Ukuran berkas maksimal 2 MB.',
        ];
    }

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }
}
