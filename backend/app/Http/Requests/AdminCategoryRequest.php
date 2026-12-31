<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AdminCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $rule = Rule::unique('categories', 'name')
            ->where(function ($query) {
                $query->where('type', $this->input('type'))
                    ->whereNull('user_id')
                    ->where('is_default', true);
            });

        if ($this->route('id')) {
            $rule->ignore($this->route('id'));
        }

        return [
            'name' => ['required', 'string', 'max:100', $rule],
            'type' => ['required', Rule::in(['revenu', 'depense'])],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Le nom de la catégorie est obligatoire.',
            'name.string' => 'Le nom de la catégorie doit être une chaîne de caractères.',
            'name.max' => 'Le nom de la catégorie ne doit pas dépasser 100 caractères.',
            'name.unique' => 'Cette catégorie par défaut existe déjà pour ce type.',
            'type.required' => 'Le type de la catégorie est obligatoire.',
            'type.in' => 'Choisissez revenu ou dépense.',
        ];
    }
}
