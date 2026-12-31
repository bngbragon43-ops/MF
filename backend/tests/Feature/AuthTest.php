<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Notification;
use App\Notifications\ResetPasswordNotification;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Role::create(['nom' => 'utilisateur']);
        Role::create(['nom' => 'administrateur']);
    }

    public function test_registration_succeeds(): void
    {
        $response = $this->postJson('/api/register', [
            'first_name' => 'Test',
            'last_name' => 'User',
            'email' => ' TEST@EXAMPLE.COM ',
            'phone' => '+237 6 12 34 56 78',
            'password' => 'Password123',
            'password_confirmation' => 'Password123',
        ]);

        $response->assertCreated()
            ->assertJsonStructure(['user', 'token'])
            ->assertJsonPath('user.email', 'test@example.com')
            ->assertJsonMissing(['password']);
    }

    public function test_registration_adds_cameroon_prefix_to_local_phone(): void
    {
        $response = $this->postJson('/api/register', [
            'first_name' => 'Test',
            'last_name' => 'User',
            'email' => 'local-phone@example.com',
            'phone' => '6 12 34 56 78',
            'password' => 'Password123',
            'password_confirmation' => 'Password123',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.phone', '+237612345678');
    }

    public function test_duplicate_email_is_rejected(): void
    {
        $this->createUser(['email' => 'doublon@example.com']);

        $this->postJson('/api/register', [
            'first_name' => 'Test',
            'last_name' => 'User',
            'email' => 'doublon@example.com',
            'phone' => '+237612345678',
            'password' => 'Password123',
            'password_confirmation' => 'Password123',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }

    public function test_wrong_password_has_identical_auth_error(): void
    {
        $this->createUser(['email' => 'login@example.com']);

        $this->postJson('/api/login', [
            'email' => 'login@example.com',
            'password' => 'WrongPassword1',
        ])->assertUnauthorized()
            ->assertJson(['message' => 'Identifiants incorrects.']);

        $this->postJson('/api/login', [
            'email' => 'absent@example.com',
            'password' => 'WrongPassword1',
        ])->assertUnauthorized()
            ->assertJson(['message' => 'Identifiants incorrects.']);
    }

    public function test_suspended_account_is_refused(): void
    {
        $this->createUser(['email' => 'suspendu@example.com', 'status' => 'suspendu']);

        $this->postJson('/api/login', [
            'email' => 'suspendu@example.com',
            'password' => 'Password123',
        ])->assertForbidden();
    }

    public function test_login_is_limited_to_five_attempts(): void
    {
        $this->createUser(['email' => 'limited@example.com']);

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', [
                'email' => 'limited@example.com',
                'password' => 'WrongPassword1',
            ]);
        }

        $this->postJson('/api/login', [
            'email' => 'limited@example.com',
            'password' => 'WrongPassword1',
        ])->assertStatus(429);

        RateLimiter::clear('login:limited@example.com|127.0.0.1');
    }

    public function test_me_requires_a_token(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();
    }

    public function test_login_accepts_phone_in_the_identifier_field(): void
    {
        $this->createUser([
            'email' => 'telephone@example.com',
            'phone' => '+237612345678',
        ]);

        $this->postJson('/api/login', [
            'email' => '+237 6 12 34 56 78',
            'password' => 'Password123',
        ])->assertOk();
    }

    public function test_forgot_password_sends_a_reset_notification(): void
    {
        Notification::fake();
        $this->createUser(['email' => 'reset@example.com']);

        $this->postJson('/api/forgot-password', [
            'email' => 'reset@example.com',
        ])->assertOk();

        Notification::assertSentTo(
            User::where('email', 'reset@example.com')->first(),
            ResetPasswordNotification::class
        );
    }

    public function test_reset_password_accepts_a_single_use_token(): void
    {
        $user = $this->createUser(['email' => 'reset2@example.com']);
        $token = Password::broker()->createToken($user);

        $this->postJson('/api/reset-password', [
            'email' => 'reset2@example.com',
            'token' => $token,
            'password' => 'NewPassword123',
            'password_confirmation' => 'NewPassword123',
        ])->assertOk();

        $this->assertTrue(Hash::check('NewPassword123', $user->fresh()->password));

        $this->postJson('/api/reset-password', [
            'email' => 'reset2@example.com',
            'token' => $token,
            'password' => 'OtherPassword123',
            'password_confirmation' => 'OtherPassword123',
        ])->assertStatus(422);
    }

    private function createUser(array $overrides = []): User
    {
        $role = Role::where('nom', 'utilisateur')->first();
        return User::create(array_merge([
            'role_id' => $role->id,
            'first_name' => 'Test',
            'last_name' => 'User',
            'email' => 'test@example.com',
            'phone' => '+2376'.fake()->numerify('########'),
            'password' => Hash::make('Password123'),
            'status' => 'actif',
            'email_verified' => false,
        ], $overrides));
    }
}
