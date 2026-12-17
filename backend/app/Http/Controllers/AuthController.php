<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    // Create a new user account and give back a token.
    public function register(Request $request): JsonResponse
    {
        // Check that name, email and password were sent and look valid.
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
        ]);

        // Save the new user; the password is hashed automatically by the model.
        $user = User::create($data);

        // Make a new API token for this user, named "web".
        $token = $user->createToken('web')->plainTextToken;

        // Send the user and token back as JSON with a 201 "created" status.
        return response()->json(['user' => $user, 'token' => $token], 201);
    }

    // Check the email and password and give back a token.
    public function login(Request $request): JsonResponse
    {
        // Check that email and password were sent.
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        // Find the user with this email address.
        $user = User::where('email', $data['email'])->first();

        // Stop if no user exists or the password does not match.
        if (! $user || ! Hash::check($data['password'], $user->password)) {
            // Send a 401 "unauthorized" error with a clear message.
            return response()->json(['message' => 'Invalid email or password.'], 401);
        }

        // Make a new API token for this user.
        $token = $user->createToken('web')->plainTextToken;

        // Send the user and token back as JSON.
        return response()->json(['user' => $user, 'token' => $token]);
    }

    // Return the logged-in user's details.
    public function me(Request $request): JsonResponse
    {
        // $request->user() is the user behind the token.
        return response()->json(['user' => $request->user()]);
    }

    // Delete the token used for this request (log out).
    public function logout(Request $request): JsonResponse
    {
        // Remove only the token that made this request.
        $request->user()->currentAccessToken()->delete();

        // Confirm the logout with a message.
        return response()->json(['message' => 'Logged out.']);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => 'required|email']);
        $user = User::where('email', $data['email'])->first();
        if (! $user) return response()->json(['message' => 'If the email exists, a reset token was created.']);
        $token = Str::random(64);
        \DB::table('password_reset_tokens')->updateOrInsert(['email' => $user->email], ['token' => $token, 'token_hash' => Hash::make($token), 'created_at' => now()]);
        return response()->json(['message' => 'Reset token created for local development.', 'token' => $token]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => 'required|email', 'token' => 'required', 'password' => 'required|string|min:8']);
        $row = \DB::table('password_reset_tokens')->where('email', $data['email'])->first();
        abort_unless($row && Hash::check($data['token'], $row->token_hash ?? $row->token), 422, 'Invalid reset token.');
        User::where('email', $data['email'])->update(['password' => Hash::make($data['password'])]);
        \DB::table('password_reset_tokens')->where('email', $data['email'])->delete();
        return response()->json(['message' => 'Password reset.']);
    }

    public function verifyEmail(Request $request): JsonResponse
    {
        $request->user()->forceFill(['email_verified_at' => now()])->save();
        return response()->json(['message' => 'Email verified.', 'user' => $request->user()]);
    }
}
