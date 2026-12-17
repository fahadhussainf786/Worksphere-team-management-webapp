<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    // A new user can register and gets a token back.
    public function test_user_can_register(): void
    {
        // Send the registration request.
        $response = $this->postJson('/api/v1/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password123',
        ]);

        // Expect a 201 and a token in the response.
        $response->assertCreated()->assertJsonStructure(['user', 'token']);
    }

    // A user can log in with the right password.
    public function test_user_can_login(): void
    {
        // Create a user with a known password.
        $user = User::factory()->create(['password' => 'password123']);

        // Log in as that user.
        $response = $this->postJson('/api/v1/login', [
            'email' => $user->email,
            'password' => 'password123',
        ]);

        // Expect a token back.
        $response->assertOk()->assertJsonStructure(['user', 'token']);
    }

    // A wrong password is rejected.
    public function test_login_fails_with_wrong_password(): void
    {
        // Create a user.
        $user = User::factory()->create(['password' => 'password123']);

        // Try to log in with a bad password.
        $response = $this->postJson('/api/v1/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        // Expect a 401 error.
        $response->assertUnauthorized();
    }

    // The /me route needs a token and returns the user when given one.
    public function test_me_requires_a_token(): void
    {
        // Without a token it should fail.
        $this->getJson('/api/v1/me')->assertUnauthorized();

        // With a token it should return the user.
        $user = User::factory()->create();
        $token = $user->createToken('web')->plainTextToken;

        $this->withHeader('Authorization', "Bearer $token")
            ->getJson('/api/v1/me')
            ->assertOk()
            ->assertJsonPath('user.email', $user->email);
    }

    // Logging out deletes the token.
    public function test_user_can_logout(): void
    {
        // Create a user and a token.
        $user = User::factory()->create();
        $token = $user->createToken('web')->plainTextToken;

        // Call logout with the token.
        $this->withHeader('Authorization', "Bearer $token")
            ->postJson('/api/v1/logout')
            ->assertOk();

        // The token should be gone from the database.
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }
}
