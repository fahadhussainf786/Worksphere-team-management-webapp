<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Workspace;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WorkspaceTest extends TestCase
{
    use RefreshDatabase;

    // A logged-in user can create a workspace and becomes its owner.
    public function test_user_can_create_a_workspace(): void
    {
        // Make a user and log them in.
        $user = User::factory()->create();

        // Send the create request with the user's token.
        $response = $this->actingAs($user)
            ->postJson('/api/v1/workspaces', ['name' => 'Acme Inc']);

        // Expect a 201 with the new workspace.
        $response->assertCreated()
            ->assertJsonPath('workspace.name', 'Acme Inc')
            ->assertJsonPath('workspace.slug', 'acme-inc');

        // The creator should be saved as an "owner" member.
        $this->assertDatabaseHas('workspace_members', [
            'user_id' => $user->id,
            'role' => 'owner',
        ]);
    }

    // A second workspace with the same name gets a numbered slug.
    public function test_slugs_are_made_unique(): void
    {
        // Make a user.
        $user = User::factory()->create();

        // Create the same workspace name twice.
        $this->actingAs($user)->postJson('/api/v1/workspaces', ['name' => 'Acme']);
        $response = $this->actingAs($user)->postJson('/api/v1/workspaces', ['name' => 'Acme']);

        // The second one should be "acme-2".
        $response->assertCreated()->assertJsonPath('workspace.slug', 'acme-2');
    }

    // The list only shows workspaces the user belongs to.
    public function test_index_only_lists_your_workspaces(): void
    {
        // Make two users.
        $me = User::factory()->create();
        $someoneElse = User::factory()->create();

        // One workspace for me, one for them.
        $this->actingAs($me)->postJson('/api/v1/workspaces', ['name' => 'Mine']);
        $this->actingAs($someoneElse)->postJson('/api/v1/workspaces', ['name' => 'Theirs']);

        // Ask for my list.
        $response = $this->actingAs($me)->getJson('/api/v1/workspaces');

        // I should only see my own workspace.
        $response->assertOk()
            ->assertJsonCount(1, 'workspaces')
            ->assertJsonPath('workspaces.0.name', 'Mine')
            ->assertJsonPath('workspaces.0.role', 'owner');
    }

    // Guests cannot create or list workspaces.
    public function test_guests_are_rejected(): void
    {
        // No token means 401 on both routes.
        $this->getJson('/api/v1/workspaces')->assertUnauthorized();
        $this->postJson('/api/v1/workspaces', ['name' => 'Nope'])->assertUnauthorized();
    }

    // A name is required.
    public function test_name_is_required(): void
    {
        // Make a user.
        $user = User::factory()->create();

        // Send no name.
        $response = $this->actingAs($user)->postJson('/api/v1/workspaces', []);

        // Expect a 422 validation error.
        $response->assertUnprocessable()->assertJsonValidationErrors('name');
    }
}
