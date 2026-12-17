<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase567Test extends TestCase
{
    use RefreshDatabase;

    public function test_member_can_comment_and_read_activity(): void
    {
        $user = User::factory()->create();
        $workspace = $this->actingAs($user)->postJson('/api/v1/workspaces', ['name' => 'Acme'])->json('workspace');
        $project = $this->actingAs($user)->postJson("/api/v1/workspaces/{$workspace['id']}/projects", ['name' => 'Website'])->json('project');
        $list = $this->actingAs($user)->postJson("/api/v1/projects/{$project['id']}/lists", ['name' => 'To do'])->json('list');
        $card = $this->actingAs($user)->postJson("/api/v1/lists/{$list['id']}/cards", ['title' => 'Fix login'])->json('card');

        $this->actingAs($user)->postJson("/api/v1/cards/{$card['id']}/comments", ['body' => 'Started'])->assertCreated();
        $this->actingAs($user)->getJson("/api/v1/cards/{$card['id']}/comments")->assertOk()->assertJsonPath('comments.0.body', 'Started');
        $this->actingAs($user)->getJson("/api/v1/workspaces/{$workspace['id']}/activity")->assertOk()->assertJsonCount(1, 'activity');
    }

    public function test_owner_can_view_subscription_and_change_plan(): void
    {
        $user = User::factory()->create();
        $workspace = $this->actingAs($user)->postJson('/api/v1/workspaces', ['name' => 'Acme'])->json('workspace');

        $plans = $this->getJson('/api/v1/plans')->assertOk()->json('plans');
        $pro = collect($plans)->firstWhere('slug', 'pro');
        $this->actingAs($user)->getJson("/api/v1/workspaces/{$workspace['id']}/subscription")->assertOk()->assertJsonPath('subscription.plan.slug', 'free');
        $this->actingAs($user)->postJson("/api/v1/workspaces/{$workspace['id']}/subscription", ['plan_id' => $pro['id']])->assertOk()->assertJsonPath('subscription.plan.slug', 'pro');
    }

    public function test_members_can_view_workspace_metrics_and_super_admin_can_view_platform_metrics(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->postJson('/api/v1/workspaces', ['name' => 'Acme']);
        $this->actingAs($user)->getJson('/api/v1/admin/overview')->assertOk()->assertJsonPath('scope', 'workspace');

        $user->forceFill(['is_super_admin' => true])->save();
        $this->actingAs($user)->getJson('/api/v1/admin/overview')->assertOk()->assertJsonPath('scope', 'platform')->assertJsonStructure(['metrics' => ['users', 'workspaces', 'projects', 'tasks']]);
    }
}
