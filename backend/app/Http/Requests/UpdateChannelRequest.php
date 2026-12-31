<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateChannelRequest extends FormRequest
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
            'type' => ['required', Rule::in(['especes', 'mtn_momo', 'orange_money', 'banque'])],
            'label' => [
                'required',
                'string',
                'max:100',
                Rule::unique('channels', 'label')
                    ->where(fn ($query) => $query->where('user_id', $this->user()->id))
                    ->ignore($this->route('id')),
            ],
            'initial_balance' => ['required', 'numeric', 'min:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'type.required' => 'Le type de canal est obligatoire.',
            'type.in' => 'Choisissez un type de canal valide.',
            'label.required' => 'Le nom du canal est obligatoire.',
            'label.string' => 'Le nom du canal doit être une chaîne de caractères.',
            'label.max' => 'Le nom du canal ne doit pas dépasser 100 caractères.',
            'label.unique' => 'Vous utilisez déjà ce nom pour un autre canal.',
            'initial_balance.required' => 'Le solde initial est obligatoire.',
            'initial_balance.numeric' => 'Le solde initial doit être un nombre.',
            'initial_balance.min' => 'Le solde initial doit être positif ou nul.',
        ];
    }
}
