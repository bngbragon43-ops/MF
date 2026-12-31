<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Illuminate\Support\Facades\Password as PasswordBroker;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $phone = preg_replace('/[\s\-().]+/', '', (string) $request->input('phone'));
        if (preg_match('/^6\d{8}$/', $phone)) {
            $phone = '+237' . $phone;
        } elseif (preg_match('/^2376\d{8}$/', $phone)) {
            $phone = '+' . $phone;
        }

        $request->merge([
            'email' => strtolower(trim((string) $request->input('email'))),
            'phone' => $phone,
        ]);

        $validated = $request->validate([
            'first_name' => ['required', 'string', 'min:2', 'max:50'],
            'last_name' => ['required', 'string', 'min:2', 'max:50'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['required', 'regex:/^\+2376\d{8}$/', 'unique:users,phone'],
            'password' => ['required', 'confirmed', PasswordRule::min(8)->letters()->numbers()],
        ], [
            'first_name.required' => 'Le prénom est obligatoire.',
            'first_name.min' => 'Le prénom doit contenir au moins 2 caractères.',
            'first_name.max' => 'Le prénom ne doit pas dépasser 50 caractères.',
            'last_name.required' => 'Le nom est obligatoire.',
            'last_name.min' => 'Le nom doit contenir au moins 2 caractères.',
            'last_name.max' => 'Le nom ne doit pas dépasser 50 caractères.',
            'email.required' => 'L’adresse e-mail est obligatoire.',
            'email.email' => 'Saisissez une adresse e-mail valide.',
            'email.unique' => 'Cette adresse e-mail est déjà utilisée.',
            'phone.required' => 'Le numéro de téléphone est obligatoire.',
            'phone.regex' => 'Saisissez un numéro local commençant par 6 et contenant 9 chiffres.',
            'phone.unique' => 'Ce numéro de téléphone est déjà utilisé.',
            'password.required' => 'Le mot de passe est obligatoire.',
            'password.confirmed' => 'La confirmation du mot de passe ne correspond pas.',
            'password' => 'Le mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre.',
        ]);

        $role = Role::where('nom', 'utilisateur')->firstOrFail();
        $user = User::create([
            'role_id' => $role->id,
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'password' => $validated['password'],
            'status' => 'actif',
            'email_verified' => false,
        ]);

        $token = $user->createToken('auth-token', ['*'], now()->addDay())->plainTextToken;

        return response()->json([
            'user' => $this->publicUser($user),
            'token' => $token,
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $request->merge([
            'email' => strtolower(trim((string) $request->input('email'))),
        ]);

        $validated = $request->validate([
            'email' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string'],
            'remember' => ['sometimes', 'boolean'],
        ], [
            'email.required' => 'Saisissez votre téléphone ou adresse e-mail.',
            'email.max' => 'L’identifiant est trop long.',
            'password.required' => 'Le mot de passe est obligatoire.',
        ]);

        $identifier = strtolower(trim($validated['email']));
        $phone = preg_replace('/\s+/', '', $identifier);
        $key = 'login:' . $identifier . '|' . $request->ip();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            $seconds = RateLimiter::availableIn($key);
            return response()->json([
                'message' => 'Trop de tentatives. Veuillez réessayer dans '.$seconds.' secondes.',
            ], 429);
        }

        $user = str_contains($identifier, '@')
            ? User::where('email', $identifier)->first()
            : User::where('phone', $phone)->first();
        if (!$user || !Hash::check($validated['password'], $user->password)) {
            RateLimiter::hit($key, 60);
            return response()->json(['message' => 'Identifiants incorrects.'], 401);
        }

        if ($user->status !== 'actif') {
            return response()->json([
                'message' => 'Ce compte est actuellement indisponible.',
            ], 403);
        }

        RateLimiter::clear($key);
        $expiresAt = !empty($validated['remember'])
            ? now()->addDays(30)
            : now()->addDay();
        $token = $user->createToken('auth-token', ['*'], $expiresAt)->plainTextToken;

        return response()->json([
            'user' => $this->publicUser($user),
            'role' => $user->role?->nom,
            'token' => $token,
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load('role');
        return response()->json([
            'user' => $this->publicUser($user),
            'role' => $user->role?->nom,
        ]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $identifier = strtolower(trim((string) $request->input('email')));
        $phone = preg_replace('/\s+/', '', $identifier);

        $request->merge(['email' => $identifier]);
        $request->validate([
            'email' => ['required', 'string', 'max:255'],
        ], [
            'email.required' => 'Saisissez votre téléphone ou adresse e-mail.',
            'email.max' => 'L’identifiant est trop long.',
        ]);

        $user = str_contains($identifier, '@')
            ? User::where('email', $identifier)->first()
            : User::where('phone', $phone)->first();

        if ($user) {
            $user->sendPasswordResetNotification(
                PasswordBroker::broker()->createToken($user)
            );
        }

        return response()->json([
            'message' => 'Si ce compte existe, un lien de réinitialisation a été envoyé par e-mail.',
        ]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $request->merge([
            'email' => strtolower(trim((string) $request->input('email'))),
        ]);

        $validated = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'confirmed', PasswordRule::min(8)->letters()->numbers()],
        ], [
            'token.required' => 'Le lien de réinitialisation est invalide.',
            'email.required' => 'L’adresse e-mail est obligatoire.',
            'email.email' => 'Saisissez une adresse e-mail valide.',
            'password.required' => 'Le mot de passe est obligatoire.',
            'password.confirmed' => 'La confirmation du mot de passe ne correspond pas.',
            'password' => 'Le mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre.',
        ]);

        $status = PasswordBroker::broker()->reset(
            [
                'email' => $validated['email'],
                'password' => $validated['password'],
                'password_confirmation' => $request->input('password_confirmation'),
                'token' => $validated['token'],
            ],
            function (User $user, string $password): void {
                $user->forceFill([
                    'password' => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();
                $user->tokens()->delete();
            }
        );

        if ($status !== PasswordBroker::PASSWORD_RESET) {
            return response()->json([
                'message' => 'Le lien est invalide ou a expiré.',
            ], 422);
        }

        return response()->json([
            'message' => 'Votre mot de passe a été réinitialisé.',
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        $currentToken = $user->currentAccessToken();
        if ($currentToken) {
            $user->tokens()->whereKey($currentToken->getKey())->delete();
        }

        return response()->json([
            'message' => 'Déconnexion réussie.',
        ]);
    }

    private function publicUser(User $user): array
    {
        return [
            'id' => $user->id,
            'role_id' => $user->role_id,
            'first_name' => $user->first_name,
            'last_name' => $user->last_name,
            'email' => $user->email,
            'phone' => $user->phone,
            'status' => $user->status,
            'email_verified' => $user->email_verified,
            'created_at' => $user->created_at,
            'updated_at' => $user->updated_at,
        ];
    }
}
