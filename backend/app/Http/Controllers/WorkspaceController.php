<?php

namespace App\Http\Controllers;

use App\Models\Workspace;
use App\Models\Card;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class WorkspaceController extends Controller
{
    // List only the workspaces the logged-in user belongs to.
    public function index(Request $request): JsonResponse
    {
        // Ask the user's memberships, and include the workspace and the role.
        $workspaces = $request->user()
            ->workspaceMemberships() // The user's membership rows.
            ->with('workspace') // Load the workspace for each row.
            ->get() // Run the query.
            ->map(function ($membership) {
                $workspace = $membership->workspace;
                $projectIds = $workspace->projects()->pluck('id');
                $tasks = Card::whereHas('list', fn ($query) => $query->whereIn('project_id', $projectIds));
                return [
                    'id' => $workspace->id,
                    'name' => $workspace->name,
                    'slug' => $workspace->slug,
                    'role' => $membership->role,
                    'stats' => [
                        'projects' => $projectIds->count(),
                        'tasks' => (clone $tasks)->count(),
                        'open_tasks' => (clone $tasks)->where('status', '!=', 'completed')->count(),
                        'completed_tasks' => (clone $tasks)->where('status', 'completed')->count(),
                    ],
                ];
            });

        // Send the list back as JSON.
        return response()->json(['workspaces' => $workspaces]);
    }

    // Create a workspace and make the logged-in user its owner.
    public function store(Request $request): JsonResponse
    {
        // Check the name was sent.
        $data = $request->validate([
            'name' => 'required|string|max:255',
        ]);

        // Make a slug from the name, and add a number if that slug is taken.
        $slug = $this->uniqueSlug($data['name']);

        // Create the workspace, owned by the logged-in user.
        $workspace = Workspace::create([
            'name' => $data['name'], // The name the user typed.
            'slug' => $slug, // The unique slug we just made.
            'owner_id' => $request->user()->id, // The creator becomes the owner.
        ]);

        // Add the owner as a member with the "owner" role.
        $workspace->memberships()->create([
            'user_id' => $request->user()->id, // Same user.
            'role' => 'owner', // Full control.
        ]);

        // Send the new workspace back with a 201 "created" status.
        return response()->json(['workspace' => $workspace], 201);
    }

    // Turn a name into a slug that is not used yet.
    private function uniqueSlug(string $name): string
    {
        // Lowercase it and replace anything that is not a letter or number with a dash.
        $base = Str::slug($name);
        // Start with the plain slug.
        $slug = $base;
        // Count up until the slug is free.
        $number = 2;
        while (Workspace::where('slug', $slug)->exists()) {
            // Try "acme-inc-2", then "acme-inc-3", and so on.
            $slug = "{$base}-{$number}";
            // Next time try the next number.
            $number++;
        }

        // Return the free slug.
        return $slug;
    }
}
