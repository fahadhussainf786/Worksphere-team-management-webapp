<?php

namespace Tests\Feature;

use App\Models\Workspace;
use Database\Seeders\DemoWorkspaceSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DemoLoginTest extends TestCase
{
    use RefreshDatabase;

    // The seeder creates the demo workspace, and demo login returns a token.
    public function test_demo_login_returns_user_and_token(): void
    {
        // Seed the demo workspace.
        $this->seed(DemoWorkspaceSeeder::class);

        // Ask for a one-click demo login.
        $response = $this->postJson('/api/v1/demo-login');

        // Expect the demo user and a token, same shape as normal login.
        $response->assertOk()
            ->assertJsonStructure(['user', 'token'])
            ->assertJsonPath('user.email', config('demo.email'));
    }

    // The demo token only ever sees the Northwind Studio workspace.
    public function test_demo_token_sees_only_demo_workspace(): void
    {
        $this->seed(DemoWorkspaceSeeder::class);
        $token = $this->postJson('/api/v1/demo-login')->json('token');

        $response = $this->withToken($token)->getJson('/api/v1/workspaces');

        $response->assertOk()
            ->assertJsonCount(1, 'workspaces')
            ->assertJsonPath('workspaces.0.name', 'Northwind Studio')
            ->assertJsonPath('workspaces.0.stats.projects', 3);
    }

    // Nobody can reset the shared demo account's password.
    public function test_demo_password_cannot_be_reset(): void
    {
        $this->seed(DemoWorkspaceSeeder::class);
        $email = config('demo.email');

        $this->postJson('/api/v1/forgot-password', ['email' => $email])
            ->assertForbidden();

        $this->postJson('/api/v1/reset-password', [
            'email' => $email,
            'token' => 'anything',
            'password' => 'newpassword123',
        ])->assertForbidden();
    }

    // Re-running the seeder resets cleanly: still one workspace, 3 projects.
    public function test_reseeding_keeps_one_demo_workspace(): void
    {
        $this->seed(DemoWorkspaceSeeder::class);
        $this->seed(DemoWorkspaceSeeder::class);

        $workspaces = Workspace::where('slug', config('demo.workspace_slug'))->get();
        $this->assertCount(1, $workspaces);
        $this->assertSame(3, $workspaces->first()->projects()->count());
    }

    // Before seeding, demo login says so cleanly instead of crashing.
    public function test_demo_login_before_seeding_returns_503(): void
    {
        $this->postJson('/api/v1/demo-login')->assertStatus(503);
    }
}
