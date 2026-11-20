<?php

namespace Tests\Feature;

use Tests\TestCase;

// Check that the frontend's public health request receives real API JSON.
class ApiHealthTest extends TestCase
{
    // Keep the health check independent of MySQL so Phase 0 can pass before database setup.
    public function test_health_endpoint_returns_api_status(): void
    {
        // Send the same GET request that the frontend setup page uses.
        $response = $this->getJson('/api/v1/health');

        // Confirm Laravel returns a successful response with the expected service data.
        $response->assertOk()->assertJson([
            'status' => 'ok',
            'service' => 'WorkSphere API',
        ]);
    }

    // Check that the first dashboard slice returns the data the frontend needs.
    public function test_dashboard_endpoint_returns_workspace_summary(): void
    {
        // Request the dashboard overview without requiring a database.
        $response = $this->getJson('/api/v1/dashboard');

        // Confirm the response shape and the initial empty counts.
        $response->assertOk()->assertJson([
            'title' => 'My workspace',
            'stats' => [
                ['label' => 'Projects', 'value' => 0],
                ['label' => 'Open tasks', 'value' => 0],
                ['label' => 'Team members', 'value' => 0],
            ],
        ])->assertJsonPath('board.0.name', 'Backlog')
          ->assertJsonPath('board.1.name', 'In progress')
          ->assertJsonPath('board.2.name', 'Done');
    }
}
