<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Add versioning to every endpoint in this first API slice.
Route::prefix('v1')->group(function () {
    // Report that Laravel is running without checking the database.
    Route::get('/health', function () {
        // Return real API status for the frontend setup page.
        return response()->json([
            // Tell the frontend whether this API request succeeded.
            'status' => 'ok',
            // Identify the backend service in the response.
            'service' => 'WorkSphere API',
        ]);
    });

    // Return the first simple workspace overview for the dashboard page.
    Route::get('/dashboard', function () {
        // Keep this first slice database-free so it runs before MySQL setup.
        return response()->json([
            // Give the frontend a friendly heading for the overview.
            'title' => 'My workspace',
            // Provide summary cards that later will come from database records.
            'stats' => [
                ['label' => 'Projects', 'value' => 0],
                ['label' => 'Open tasks', 'value' => 0],
                ['label' => 'Team members', 'value' => 0],
            ],
            // Explain what the user can do next while the product is being built.
            'next_step' => 'Create your first project to start organizing work.',
            // Include a tiny starter board so the frontend can show the product's main shape.
            'board' => [
                [
                    'name' => 'Backlog',
                    'color' => 'violet',
                    'tasks' => [
                        ['title' => 'Plan the first workspace', 'tag' => 'Planning', 'tone' => 'lavender'],
                    ],
                ],
                [
                    'name' => 'In progress',
                    'color' => 'blue',
                    'tasks' => [
                        ['title' => 'Shape the dashboard', 'tag' => 'Design', 'tone' => 'sky'],
                    ],
                ],
                [
                    'name' => 'Done',
                    'color' => 'coral',
                    'tasks' => [
                        ['title' => 'Connect the API', 'tag' => 'Setup', 'tone' => 'peach'],
                    ],
                ],
            ],
        ]);
    });

    // Keep the protected current-user endpoint for the upcoming auth slice.
    Route::get('/user', function (Request $request) {
        // Return the signed-in user only after Sanctum authentication succeeds.
        return $request->user();
    })->middleware('auth:sanctum');
});
