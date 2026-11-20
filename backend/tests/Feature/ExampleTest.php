<?php

namespace Tests\Feature;

use Tests\TestCase;

// Check that the backend root points users to its API health check.
class ExampleTest extends TestCase
{
    // Keep the backend root useful without rendering a second frontend.
    public function test_backend_root_redirects_to_health_check(): void
    {
        // Open the backend root like a browser would.
        $response = $this->get('/');

        // Confirm it sends the browser to the API health endpoint.
        $response->assertRedirect('/api/v1/health');
    }
}
