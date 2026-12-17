<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\Workspace;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    // These are the six columns every new board starts with.
    private const DEFAULT_COLUMNS = [
        ['name' => 'To-do', 'key' => 'to_do'], ['name' => 'In Progress', 'key' => 'in_progress'],
        ['name' => 'On Hold', 'key' => 'on_hold'], ['name' => 'In Review', 'key' => 'in_review'],
        ['name' => 'Completed', 'key' => 'completed'], ['name' => 'Cancelled', 'key' => 'cancelled'],
    ];
    // List the projects (boards) inside one workspace.
    public function index(Request $request, Workspace $workspace): JsonResponse
    {
        // Confirm that the current user belongs to this workspace.
        // Stop with 403 if the user is not in this workspace.
        $request->user()->memberOf($workspace);

        // Load every project of this workspace, newest first.
        $projects = $workspace->projects()->latest()->get();

        // Send the list back as JSON.
        return response()->json(['projects' => $projects]);
    }

    // Create a project (board) inside one workspace.
    public function store(Request $request, Workspace $workspace): JsonResponse
    {
        // Confirm that the current user can create inside this workspace.
        // Stop with 403 if the user is not in this workspace.
        $request->user()->memberOf($workspace);

        // Check the name was sent.
        $data = $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $free = Plan::firstOrCreate(['slug' => 'free'], ['name' => 'Free', 'max_projects' => 3, 'max_members' => 5, 'price_cents' => 0]);
        $subscription = Subscription::firstOrCreate(['workspace_id' => $workspace->id], ['plan_id' => $free->id, 'starts_at' => now()]);
        abort_if($workspace->projects()->count() >= $subscription->plan->max_projects, 422, 'Your plan project limit has been reached.');

        // Create the project inside this workspace.
        // Create the project with its first background theme.
        $project = $workspace->projects()->create($data + ['background' => 'aurora']);
        // Add the standard workflow columns.
        $this->createDefaultColumns($project);

        // Send the new project back with a 201 "created" status.
        return response()->json(['project' => $project], 201);
    }

    // Show one project with all of its lists and cards (the whole board).
    public function show(Request $request, Project $project): JsonResponse
    {
        // Confirm that the current user can view this project.
        // Stop with 403 if the user is not in the project's workspace.
        $request->user()->memberOf($project->workspace);

        // Upgrade older projects to the standard board layout when needed.
        $this->ensureDefaultColumns($project);
        // Load columns and cards together for one board response.
        $project->load('lists.cards');

        // Send the board back as JSON.
        return response()->json(['project' => $project]);
    }

    public function update(Request $request, Project $project): JsonResponse
    {
        // Confirm that the current user can edit this project.
        $request->user()->memberOf($project->workspace);
        // Accept only the project fields this screen can change.
        $data = $request->validate(['name' => 'sometimes|string|max:255', 'background' => 'sometimes|in:aurora,forest,sunset,ocean,midnight']);
        // Save the new project settings.
        $project->update($data);
        return response()->json(['project' => $project]);
    }

    private function createDefaultColumns(Project $project): void
    {
        // Create each standard column in its visual order.
        foreach (self::DEFAULT_COLUMNS as $position => $column) $project->lists()->create($column + ['position' => $position]);
    }

    private function ensureDefaultColumns(Project $project): void
    {
        // Read existing columns so older boards can be upgraded safely.
        $lists = $project->lists()->get();
        // Collect the keys that belong to the standard board.
        $defaultKeys = collect(self::DEFAULT_COLUMNS)->pluck('key');
        // Stop when all standard columns already exist.
        if ($lists->whereIn('key', $defaultKeys)->count() === count(self::DEFAULT_COLUMNS)) return;
        // Create all columns for a completely empty board.
        if ($lists->isEmpty()) { $this->createDefaultColumns($project); return; }

        // Translate common older column names into stable keys.
        $names = ['to do' => 'to_do', 'in progress' => 'in_progress', 'on hold' => 'on_hold', 'in review' => 'in_review', 'completed' => 'completed', 'done' => 'completed', 'cancelled' => 'cancelled'];
        // Upgrade any old column whose name matches a standard status.
        foreach ($lists as $list) {
            $key = $names[strtolower($list->name)] ?? null;
            if ($key) $list->update(['key' => $key]);
        }
        // Read keys again after upgrading old columns.
        $existing = $project->lists()->pluck('key')->all();
        // Add only the standard columns that are still missing.
        foreach (self::DEFAULT_COLUMNS as $position => $column) {
            if (! in_array($column['key'], $existing, true)) $project->lists()->create($column + ['position' => $position]);
        }
    }
}
