<?php

namespace Tests\Feature;

use App\Models\Card;
use App\Models\Project;
use App\Models\ProjectList;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BoardTest extends TestCase
{
    use RefreshDatabase;

    // A helper that makes a user with one workspace, and returns both.
    private function userWithWorkspace(): array
    {
        // Make the user.
        $user = User::factory()->create();
        // Create a workspace through the API so membership is set up correctly.
        $workspace = $this->actingAs($user)
            ->postJson('/api/v1/workspaces', ['name' => 'Acme'])
            ->json('workspace');

        // Return both as an array.
        return [$user, $workspace];
    }

    // Phase 3: a member can create a project in a workspace.
    public function test_member_can_create_a_project(): void
    {
        // Make a user and workspace.
        [$user, $workspace] = $this->userWithWorkspace();

        // Create a board.
        $response = $this->actingAs($user)
            ->postJson("/api/v1/workspaces/{$workspace['id']}/projects", ['name' => 'Website']);

        // Expect a 201 with the name back.
        $response->assertCreated()->assertJsonPath('project.name', 'Website');
    }

    // Phase 3: a non-member cannot see or add projects (the wall holds).
    public function test_outsiders_are_blocked(): void
    {
        // Make a user and workspace.
        [$user, $workspace] = $this->userWithWorkspace();

        // Make a different user who is not in that workspace.
        $outsider = User::factory()->create();

        // Both routes should refuse them.
        $this->actingAs($outsider)
            ->getJson("/api/v1/workspaces/{$workspace['id']}/projects")
            ->assertForbidden();
        $this->actingAs($outsider)
            ->postJson("/api/v1/workspaces/{$workspace['id']}/projects", ['name' => 'Nope'])
            ->assertForbidden();
    }

    // Phase 4: a member can add lists and cards, then read the whole board.
    public function test_board_shows_lists_and_cards(): void
    {
        // Make a user, workspace and board.
        [$user, $workspace] = $this->userWithWorkspace();
        $project = $this->actingAs($user)
            ->postJson("/api/v1/workspaces/{$workspace['id']}/projects", ['name' => 'Website'])
            ->json('project');

        // Add two columns.
        $todo = $this->actingAs($user)
            ->postJson("/api/v1/projects/{$project['id']}/lists", ['name' => 'To do'])
            ->json('list');
        $this->actingAs($user)
            ->postJson("/api/v1/projects/{$project['id']}/lists", ['name' => 'Done'])
            ->assertCreated();

        // Add a card to the first column.
        $this->actingAs($user)
            ->postJson("/api/v1/lists/{$todo['id']}/cards", ['title' => 'Fix login'])
            ->assertCreated();

        // Read the whole board.
        $response = $this->actingAs($user)->getJson("/api/v1/projects/{$project['id']}");

        // New boards include the six standard status columns plus the two custom lists.
        $response->assertOk()
            ->assertJsonCount(8, 'project.lists')
            ->assertJsonPath('project.lists.0.name', 'To-do')
            ->assertJsonPath('project.lists.6.name', 'To do')
            ->assertJsonPath('project.lists.6.cards.0.title', 'Fix login')
            ->assertJsonPath('project.lists.7.name', 'Done');
    }

    // Phase 4: a card can be moved to another list.
    public function test_card_can_be_moved(): void
    {
        // Make a user, workspace, board and two lists.
        [$user, $workspace] = $this->userWithWorkspace();
        $project = $this->actingAs($user)
            ->postJson("/api/v1/workspaces/{$workspace['id']}/projects", ['name' => 'Website'])
            ->json('project');
        $todo = $this->actingAs($user)
            ->postJson("/api/v1/projects/{$project['id']}/lists", ['name' => 'To do'])
            ->json('list');
        $done = $this->actingAs($user)
            ->postJson("/api/v1/projects/{$project['id']}/lists", ['name' => 'Done'])
            ->json('list');

        // Add a card to "To do".
        $card = $this->actingAs($user)
            ->postJson("/api/v1/lists/{$todo['id']}/cards", ['title' => 'Fix login'])
            ->json('card');

        // Move it to "Done".
        $this->actingAs($user)
            ->patchJson("/api/v1/cards/{$card['id']}/move", [
                'project_list_id' => $done['id'],
                'position' => 0,
            ])
            ->assertOk()
            ->assertJsonPath('card.project_list_id', $done['id']);
    }

    // Phase 4: deleting a list deletes its cards too.
    public function test_deleting_a_list_deletes_its_cards(): void
    {
        // Make a user, workspace, board, list and card.
        [$user, $workspace] = $this->userWithWorkspace();
        $project = $this->actingAs($user)
            ->postJson("/api/v1/workspaces/{$workspace['id']}/projects", ['name' => 'Website'])
            ->json('project');
        $list = $this->actingAs($user)
            ->postJson("/api/v1/projects/{$project['id']}/lists", ['name' => 'To do'])
            ->json('list');
        $this->actingAs($user)
            ->postJson("/api/v1/lists/{$list['id']}/cards", ['title' => 'Fix login'])
            ->assertCreated();

        // Delete the list.
        $this->actingAs($user)->deleteJson("/api/v1/lists/{$list['id']}")->assertOk();

        // The card should be gone with it.
        $this->assertDatabaseCount('cards', 0);
    }

    // Phase 4: outsiders cannot add a card to someone else's board.
    public function test_outsider_cannot_add_a_card(): void
    {
        // Make a user, workspace, board and list.
        [$user, $workspace] = $this->userWithWorkspace();
        $project = $this->actingAs($user)
            ->postJson("/api/v1/workspaces/{$workspace['id']}/projects", ['name' => 'Website'])
            ->json('project');
        $list = $this->actingAs($user)
            ->postJson("/api/v1/projects/{$project['id']}/lists", ['name' => 'To do'])
            ->json('list');

        // A different user should get 403.
        $outsider = User::factory()->create();
        $this->actingAs($outsider)
            ->postJson("/api/v1/lists/{$list['id']}/cards", ['title' => 'Hack'])
            ->assertForbidden();
    }

    // Cards and lists need a name/title.
    public function test_names_are_required(): void
    {
        // Make a user, workspace, board and list.
        [$user, $workspace] = $this->userWithWorkspace();
        $project = $this->actingAs($user)
            ->postJson("/api/v1/workspaces/{$workspace['id']}/projects", ['name' => 'Website'])
            ->json('project');
        $list = $this->actingAs($user)
            ->postJson("/api/v1/projects/{$project['id']}/lists", ['name' => 'To do'])
            ->json('list');

        // Empty names should fail validation with 422.
        $this->actingAs($user)
            ->postJson("/api/v1/projects/{$project['id']}/lists", [])
            ->assertUnprocessable()->assertJsonValidationErrors('name');
        $this->actingAs($user)
            ->postJson("/api/v1/lists/{$list['id']}/cards", [])
            ->assertUnprocessable()->assertJsonValidationErrors('title');
    }

    // Sanity check that the models are wired together.
    public function test_model_relations(): void
    {
        // Make a user, workspace and board.
        [$user, $workspace] = $this->userWithWorkspace();
        $project = Project::create(['workspace_id' => $workspace['id'], 'name' => 'Website']);
        $list = ProjectList::create(['project_id' => $project->id, 'name' => 'To do']);
        Card::create(['project_list_id' => $list->id, 'title' => 'Fix login']);

        // Each relation should reach the next one.
        $this->assertSame('Website', $list->project->name);
        $this->assertSame('To do', $list->cards->first()->list->name);
        $this->assertCount(1, $project->lists);
    }
}
