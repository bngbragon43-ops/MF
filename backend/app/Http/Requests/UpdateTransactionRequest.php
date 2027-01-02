<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTransactionRequest extends FormRequest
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
            'channel_id' => ['required', 'integer', Rule::exists('channels', 'id')->where(fn ($query) => $query->where('user_id', $this->user()->id)->where('is_active', true))],
            'category_id' => [
                'exclude_if:type,transfert',
                'required_unless:type,transfert',
                'prohibited_if:type,transfert',
                'integer',
                Rule::exists('categories', 'id')->where(function ($query) {
                    $query->where(function ($query) {
                        $query->whereNull('user_id')->orWhere('user_id', $this->user()->id);
                    });
                    if ($this->input('type') === 'revenu') $query->where('type', 'revenu');
                    if ($this->input('type') === 'depense') $query->where('type', 'depense');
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
        return (new StoreTransactionRequest())->messages();
    }
}
