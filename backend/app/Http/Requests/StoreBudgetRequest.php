<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBudgetRequest extends FormRequest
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
            'category_id' => [
                'required',
                'integer',
                Rule::exists('categories', 'id')->where(function ($query) {
                    $query->where('type', 'depense')
                        ->where(function ($query) {
                            $query->whereNull('user_id')->orWhere('user_id', $this->user()->id);
                        });
                }),
            ],
            'monthly_limit' => ['required', 'numeric', 'gt:0'],
            'period_month' => ['required', 'integer', 'between:1,12'],
            'period_year' => ['required', 'integer', 'digits:4'],
        ];
    }

    public function messages(): array
    {
        return [
            'category_id.required' => 'La catégorie est obligatoire.',
            'category_id.exists' => 'La catégorie est inaccessible ou n’est pas une catégorie de dépense.',
            'monthly_limit.required' => 'La limite mensuelle est obligatoire.',
            'monthly_limit.numeric' => 'La limite mensuelle doit être un nombre.',
            'monthly_limit.gt' => 'La limite mensuelle doit être supérieure à 0.',
            'period_month.between' => 'Le mois doit être compris entre 1 et 12.',
            'period_year.digits' => 'L’année doit contenir 4 chiffres.',
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            if ($validator->errors()->hasAny(['category_id', 'period_month', 'period_year'])) return;
            $exists = \App\Models\Budget::where('user_id', $this->user()->id)
                ->where('category_id', $this->input('category_id'))
                ->where('period_month', $this->input('period_month'))
                ->where('period_year', $this->input('period_year'))
                ->exists();
            if ($exists) $validator->errors()->add('category_id', 'Un budget existe déjà pour cette catégorie et ce mois.');
        });
    }
}
