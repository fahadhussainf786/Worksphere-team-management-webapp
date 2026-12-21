<?php

namespace App\Http\Controllers;

use App\Models\Workspace;
use App\Models\Card;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class WorkspaceController extends Controller
{
    // List only the workspaces the logged-in user belongs to.
    // Fast version: 4 queries total, no matter how many
    // workspaces (before: 4 extra queries PER workspace, which
    // is slow because each query waits its turn locally).
    public function index(Request $request): JsonResponse
    {
        // Query 1+2: my memberships and their workspaces.
        $memberships = $request->user()
            ->workspaceMemberships()
            ->with('workspace:id,name,slug') // Only columns the UI uses.
            ->get();
        $workspaceIds = $memberships->pluck('workspace_id');

        // Query 3: project count for every workspace in one go.
        $projectCounts = Project::whereIn('workspace_id', $workspaceIds)
            ->selectRaw('workspace_id, COUNT(*) as total')
            ->groupBy('workspace_id')
            ->pluck('total', 'workspace_id');

        // Query 4: card counts for every workspace in one go,
        // split into completed vs total (open = total - completed).
        $cardCounts = Card::query()
            ->join('project_lists', 'project_lists.id', '=', 'cards.project_list_id')
            ->join('projects', 'projects.id', '=', 'project_lists.project_id')
            ->whereIn('projects.workspace_id', $workspaceIds)
            ->selectRaw("projects.workspace_id, COUNT(*) as total, SUM(CASE WHEN cards.status = 'completed' THEN 1 ELSE 0 END) as completed")
            ->groupBy('projects.workspace_id')
            ->get()
            ->keyBy('workspace_id');

        // Build the same response shape as before, from memory.
        $workspaces = $memberships->map(function ($membership) use ($projectCounts, $cardCounts) {
            $workspace = $membership->workspace;
            $cards = $cardCounts->get($workspace->id);
            $total = (int) ($cards->total ?? 0);
            $completed = (int) ($cards->completed ?? 0);
            return [
                'id' => $workspace->id,
                'name' => $workspace->name,
                'slug' => $workspace->slug,
                'role' => $membership->role,
                'stats' => [
                    'projects' => (int) ($projectCounts[$workspace->id] ?? 0),
                    'tasks' => $total,
                    'open_tasks' => $total - $completed,
                    'completed_tasks' => $completed,
                ],
            ];
        });

        // Include the user too, so the sidebar needs only this
        // one call instead of /me + /workspaces on every page.
        return response()->json([
            'user' => $request->user()->only(['id', 'name', 'email', 'is_super_admin']),
            'workspaces' => $workspaces,
        ]);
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
