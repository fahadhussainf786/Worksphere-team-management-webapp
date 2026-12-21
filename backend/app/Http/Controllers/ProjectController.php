<?php

namespace App\Http\Controllers;

use App\Models\Card;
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
        // Only the columns the cards use, with list/card counts
        // counted inside this same query (no extra round trips).
        $projects = $workspace->projects()
            ->select(['id', 'name', 'workspace_id', 'background', 'created_at'])
            ->withCount('lists')
            ->addSelect(['cards_count' => Card::selectRaw('COUNT(*)')
                ->join('project_lists', 'project_lists.id', '=', 'cards.project_list_id')
                ->whereColumn('project_lists.project_id', 'projects.id')])
            ->latest()
            ->get();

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
        // Pass the id directly: loading the workspace model just
        // to check membership would cost an extra query.
        $request->user()->memberOf($project->workspace_id);

        // Load lists, cards and assignees together (3 queries),
        // only the columns the board screen uses.
        $this->loadBoard($project);

        // Older boards may miss standard columns. Only then pay
        // for the upgrade check (normal boards skip it entirely;
        // before, this ran an extra query on EVERY board load).
        $defaultKeys = collect(self::DEFAULT_COLUMNS)->pluck('key');
        if ($project->lists->whereIn('key', $defaultKeys)->count() !== count(self::DEFAULT_COLUMNS)) {
            $this->ensureDefaultColumns($project);
            $this->loadBoard($project);
        }

        // Send the board back as JSON.
        return response()->json(['project' => $project]);
    }

    public function update(Request $request, Project $project): JsonResponse
    {
        // Confirm that the current user can edit this project.
        $request->user()->memberOf($project->workspace_id);
        // Renaming is admin work: owner/admin or super admin only.
        // The shared sample account cannot rename sample projects.
        if ($request->filled('name')) {
            $this->adminOnly($request, $project);
            abort_if(strcasecmp($request->user()->email, (string) config('demo.email')) === 0, 403, 'Sample projects cannot be renamed.');
        }
        // Accept only the project fields this screen can change.
        $data = $request->validate(['name' => 'sometimes|string|max:255', 'background' => 'sometimes|in:aurora,forest,sunset,ocean,midnight']);
        // Save the new project settings.
        $project->update($data);
        return response()->json(['project' => $project]);
    }

    // Delete a project with its lists and cards (database cascade).
    public function destroy(Request $request, Project $project): JsonResponse
    {
        // Only workspace owner/admin or super admin can delete.
        $this->adminOnly($request, $project);
        // The shared sample account cannot delete sample projects,
        // so Explore live project always stays complete.
        abort_if(strcasecmp($request->user()->email, (string) config('demo.email')) === 0, 403, 'Sample projects cannot be deleted.');
        $project->delete();
        return response()->json(['message' => 'Project deleted.']);
    }

    // Stop normal members: owner/admin role or super admin only.
    private function adminOnly(Request $request, Project $project): void
    {
        $user = $request->user();
        $role = $user->workspaceMemberships()
            ->where('workspace_id', $project->workspace_id)
            ->value('role');
        abort_unless($user->is_super_admin || in_array($role, ['owner', 'admin'], true), 403, 'Admin access only.');
    }

    // Load the whole board (lists + cards + assignees) with
    // only the columns the board screen shows.
    private function loadBoard(Project $project): void
    {
        $project->load([
            'lists' => fn ($query) => $query->select(['id', 'project_id', 'name', 'key', 'position']),
            'lists.cards' => fn ($query) => $query->select(['id', 'project_list_id', 'title', 'description', 'position', 'status', 'priority', 'due_date', 'assignee_id']),
            'lists.cards.assignee:id,name',
        ]);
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
