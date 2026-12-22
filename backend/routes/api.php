<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CardController;
use App\Http\Controllers\ListController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\WorkspaceController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\CollaborationController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Controllers\TeamController;
use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

// Simple health check that also reports the database status.
Route::get('/health', function () {
    // Start with a default message.
    $database = 'not configured';

    try {
        // Try to open a database connection.
        DB::connection()->getPdo();
        // If it worked, say so.
        $database = 'connected';
    } catch (Throwable $e) {
        // If it failed, say so instead of crashing.
        $database = 'unreachable: '.substr($e->getMessage(), 0, 180);
    }

    // Return the status as JSON.
    return response()->json([
        'app' => config('app.name'),
        'status' => 'ok',
        'database' => $database,
        'time' => now()->toIso8601String(),
    ]);
});

// Open routes: anyone can register or log in.
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
// Open route: one-click sign-in to the shared demo workspace.
Route::post('/demo-login', [AuthController::class, 'demoLogin'])->middleware('throttle:10,1');
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);

// Protected routes: you need a valid token to use these.
Route::middleware('auth:sanctum')->group(function () {
    // Get the logged-in user.
    Route::get('/me', [AuthController::class, 'me']);
    // Log out (delete the current token).
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/verify-email', [AuthController::class, 'verifyEmail']);

    // List the workspaces you belong to.
    Route::get('/workspaces', [WorkspaceController::class, 'index']);
    // Create a new workspace; you become its owner.
    Route::post('/workspaces', [WorkspaceController::class, 'store']);
    Route::get('/workspaces/{workspace}/members', [TeamController::class, 'members']);
    Route::post('/workspaces/{workspace}/invitations', [TeamController::class, 'invite']);
    Route::patch('/workspaces/{workspace}/members/{user}', [TeamController::class, 'changeRole']);
    Route::post('/invitations/accept', [TeamController::class, 'accept']);
    Route::get('/workspaces/{workspace}/dashboard', [DashboardController::class, 'show']);

    // Phase 3: projects (boards) inside a workspace.
    Route::get('/workspaces/{workspace}/projects', [ProjectController::class, 'index']);
    Route::post('/workspaces/{workspace}/projects', [ProjectController::class, 'store']);
    // Show one board with its lists and cards.
    Route::get('/projects/{project}', [ProjectController::class, 'show']);
    Route::patch('/projects/{project}', [ProjectController::class, 'update']);
    Route::delete('/projects/{project}', [ProjectController::class, 'destroy']);

    // Phase 4: lists (columns) and cards (tasks).
    Route::post('/projects/{project}/lists', [ListController::class, 'store']);
    Route::delete('/lists/{list}', [ListController::class, 'destroy']);
    Route::post('/lists/{list}/cards', [CardController::class, 'store']);
    Route::patch('/cards/{card}', [CardController::class, 'update']);
    Route::patch('/cards/{card}/move', [CardController::class, 'move']);
    Route::delete('/cards/{card}', [CardController::class, 'destroy']);

    // Phase 5: comments, activity and notifications.
    Route::get('/cards/{card}/comments', [CollaborationController::class, 'comments']);
    Route::post('/cards/{card}/comments', [CollaborationController::class, 'addComment']);
    Route::get('/workspaces/{workspace}/activity', [CollaborationController::class, 'activity']);
    Route::get('/notifications', [CollaborationController::class, 'notifications']);
    Route::patch('/notifications/{notification}/read', [CollaborationController::class, 'readNotification']);

    // Phase 6: small protected platform dashboard.
    Route::get('/admin/overview', [AdminController::class, 'overview']);

    // Phase 7: simple plan and subscription lifecycle.
    Route::get('/plans', [SubscriptionController::class, 'plans']);
    Route::get('/workspaces/{workspace}/subscription', [SubscriptionController::class, 'show']);
    Route::post('/workspaces/{workspace}/subscription', [SubscriptionController::class, 'change']);
});
