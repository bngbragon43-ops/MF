<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateBudgetRequest extends FormRequest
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
            'monthly_limit' => ['required', 'numeric', 'gt:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'monthly_limit.required' => 'La limite mensuelle est obligatoire.',
            'monthly_limit.numeric' => 'La limite mensuelle doit être un nombre.',
            'monthly_limit.gt' => 'La limite mensuelle doit être supérieure à 0.',
        ];
    }
}
