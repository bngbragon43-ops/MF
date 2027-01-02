<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTransactionRequest extends FormRequest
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
            'type' => ['required', Rule::in(['revenu', 'depense', 'transfert'])],
            'amount' => ['required', 'numeric', 'gt:0', 'regex:/^\d+(?:\.\d{1,2})?$/'],
            'fees' => ['nullable', 'numeric', 'min:0', 'regex:/^\d+(?:\.\d{1,2})?$/'],
            'description' => ['nullable', 'string', 'max:255'],
            'channel_id' => [
                'required',
                'integer',
                Rule::exists('channels', 'id')->where(fn ($query) => $query->where('user_id', $this->user()->id)->where('is_active', true)),
            ],
            'category_id' => [
                'exclude_if:type,transfert',
                'required_unless:type,transfert',
                'prohibited_if:type,transfert',
                'integer',
                Rule::exists('categories', 'id')->where(function ($query) {
                    $query->where(function ($query) {
                        $query->whereNull('user_id')->orWhere('user_id', $this->user()->id);
                    });
                    if ($this->input('type') === 'revenu') {
                        $query->where('type', 'revenu');
                    } elseif ($this->input('type') === 'depense') {
                        $query->where('type', 'depense');
                    }
                }),
            ],
            'destination_channel_id' => [
                'exclude_unless:type,transfert',
                'required_if:type,transfert',
                'prohibited_unless:type,transfert',
                'integer',
                'different:channel_id',
                Rule::exists('channels', 'id')->where(fn ($query) => $query->where('user_id', $this->user()->id)->where('is_active', true)),
            ],
            'transaction_date' => ['required', 'date', 'before_or_equal:now'],
            'external_reference' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'type.required' => 'Le type de transaction est obligatoire.',
            'type.in' => 'Choisissez revenu, dépense ou transfert.',
            'amount.required' => 'Le montant est obligatoire.',
            'amount.gt' => 'Le montant doit être supérieur à 0.',
            'amount.regex' => 'Le montant doit avoir au plus 2 décimales.',
            'fees.numeric' => 'Les frais doivent être un nombre.',
            'fees.min' => 'Les frais doivent être positifs ou nuls.',
            'fees.regex' => 'Les frais doivent avoir au plus 2 décimales.',
            'channel_id.exists' => 'Le canal source est introuvable, inaccessible ou désactivé.',
            'category_id.required_unless' => 'La catégorie est obligatoire pour un revenu ou une dépense.',
            'category_id.prohibited_if' => 'Un transfert ne doit pas avoir de catégorie.',
            'category_id.exists' => 'La catégorie est inaccessible ou ne correspond pas au type.',
            'destination_channel_id.required_if' => 'Le canal de destination est obligatoire pour un transfert.',
            'destination_channel_id.prohibited_unless' => 'Le canal de destination est réservé aux transferts.',
            'destination_channel_id.different' => 'Le canal de destination doit être différent du canal source.',
            'destination_channel_id.exists' => 'Le canal de destination est introuvable, inaccessible ou désactivé.',
            'transaction_date.before_or_equal' => 'La date de transaction ne peut pas être dans le futur.',
        ];
    }
}
