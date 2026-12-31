<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCategoryRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('categories', 'name')
                    ->where(function ($query) {
                        $query->where('type', $this->input('type'))
                            ->where(function ($query) {
                                $query->whereNull('user_id')
                                    ->orWhere('user_id', $this->user()->id);
                            });
                    })
                    ->ignore($this->route('id')),
            ],
            'type' => ['required', Rule::in(['revenu', 'depense'])],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Le nom de la catégorie est obligatoire.',
            'name.string' => 'Le nom de la catégorie doit être une chaîne de caractères.',
            'name.max' => 'Le nom de la catégorie ne doit pas dépasser 100 caractères.',
            'name.unique' => 'Cette catégorie est déjà visible pour ce type.',
            'type.required' => 'Le type de la catégorie est obligatoire.',
            'type.in' => 'Choisissez revenu ou dépense.',
        ];
    }
}
