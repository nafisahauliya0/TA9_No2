<?php

namespace Modules\Kategori\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateKategoriRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        $kategori = $this->route('kategori');

        return [
            'nama' => ['required', 'string', 'max:255', Rule::unique('kategoris', 'nama')->ignore($kategori?->id)],
            'jenis' => ['required', 'string', Rule::in(['Organik', 'Anorganik', 'B3', 'Residu'])],
            'deskripsi' => ['required', 'string'],
            'warna' => ['required', 'string', 'max:30'],
            'poin_reward' => ['required', 'integer', 'min:0', 'max:1000'],
        ];
    }

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }
}
