<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CategoryTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Role::create(['nom' => 'utilisateur']);
        Role::create(['nom' => 'administrateur']);
    }

    public function test_without_token_returns_unauthorized(): void
    {
        $this->getJson('/api/categories')->assertUnauthorized();
    }

    public function test_list_returns_default_and_personal_categories_only(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        Category::factory()->create([
            'user_id' => null,
            'name' => 'Salaire',
            'type' => 'revenu',
            'is_default' => true,
        ]);
        Category::factory()->create([
            'user_id' => $user->id,
            'name' => 'Projet',
            'type' => 'revenu',
            'is_default' => false,
        ]);
        Category::factory()->create([
            'user_id' => $other->id,
            'name' => 'Secret',
            'type' => 'revenu',
            'is_default' => false,
        ]);
        Sanctum::actingAs($user);

        $response = $this->getJson('/api/categories?type=revenu')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $names = collect($response->json('data'))->pluck('name');
        $this->assertContains('Salaire', $names);
        $this->assertContains('Projet', $names);
        $this->assertNotContains('Secret', $names);
    }

    public function test_valid_personal_category_can_be_created(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/categories', [
            'name' => 'Vente en ligne',
            'type' => 'revenu',
        ])->assertCreated()
            ->assertJsonPath('data.name', 'Vente en ligne')
            ->assertJsonPath('data.type', 'revenu')
            ->assertJsonPath('data.is_default', false)
            ->assertJsonPath('data.user_id', $user->id);
    }

    public function test_unknown_type_is_rejected(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/categories', [
            'name' => 'Test',
            'type' => 'inconnu',
        ])->assertUnprocessable()->assertJsonValidationErrors('type');
    }

    public function test_visible_name_for_same_type_is_rejected(): void
    {
        $user = User::factory()->create();
        Category::factory()->create([
            'user_id' => null,
            'name' => 'Salaire',
            'type' => 'revenu',
            'is_default' => true,
        ]);
        Sanctum::actingAs($user);

        $this->postJson('/api/categories', [
            'name' => 'Salaire',
            'type' => 'revenu',
        ])->assertUnprocessable()->assertJsonValidationErrors('name');
    }

    public function test_other_users_category_returns_not_found(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $category = Category::factory()->create([
            'user_id' => $owner->id,
            'name' => 'Projet',
            'type' => 'revenu',
        ]);
        Sanctum::actingAs($other);

        $this->putJson("/api/categories/{$category->id}", [
            'name' => 'Projet modifié',
            'type' => 'revenu',
        ])->assertNotFound();
    }

    public function test_user_cannot_modify_default_category(): void
    {
        $user = User::factory()->create();
        $category = Category::factory()->create([
            'user_id' => null,
            'name' => 'Salaire',
            'type' => 'revenu',
            'is_default' => true,
        ]);
        Sanctum::actingAs($user);

        $this->putJson("/api/categories/{$category->id}", [
            'name' => 'Salaire',
            'type' => 'revenu',
        ])->assertForbidden();
    }

    public function test_user_cannot_use_admin_route(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/admin/categories', [
            'name' => 'Catégorie admin',
            'type' => 'depense',
        ])->assertForbidden();
    }

    public function test_administrator_can_create_default_category(): void
    {
        $admin = User::factory()->create([
            'role_id' => Role::where('nom', 'administrateur')->value('id'),
        ]);
        Sanctum::actingAs($admin);

        $this->postJson('/api/admin/categories', [
            'name' => 'Abonnement',
            'type' => 'depense',
        ])->assertCreated()
            ->assertJsonPath('data.name', 'Abonnement')
            ->assertJsonPath('data.is_default', true)
            ->assertJsonPath('data.user_id', null);
    }

    public function test_seeder_can_be_run_twice_without_duplicates(): void
    {
        $this->seed(CategorySeeder::class);
        $this->seed(CategorySeeder::class);

        $this->assertSame(13, Category::where('is_default', true)->count());
        $this->assertSame(0, Category::where('is_default', true)
            ->selectRaw('name, type, COUNT(*) as total')
            ->groupBy('name', 'type')
            ->having('total', '>', 1)
            ->count());
    }
}
