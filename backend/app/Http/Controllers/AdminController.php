<?php

namespace App\Http\Controllers;

use App\Models\Card;
use App\Models\Project;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function overview(Request $request): JsonResponse
    {
        $user = $request->user();
        // Admin page is only for super admin or workspace owner/admin.
        // Normal members are blocked here, even if they open /admin directly.
        $memberships = $user->workspaceMemberships()
            ->whereIn('role', ['owner', 'admin'])
            ->with(['workspace' => fn ($query) => $query->withCount(['projects', 'memberships'])])
            ->get();
        abort_unless($user->is_super_admin || $memberships->isNotEmpty(), 403, 'Admin access only.');
        $workspaceIds = $memberships->pluck('workspace_id');
        $projectIds = Project::whereIn('workspace_id', $workspaceIds)->pluck('id');
        $taskCount = Card::whereHas('list', fn ($query) => $query->whereIn('project_id', $projectIds))->count();

        $metrics = $user->is_super_admin
            ? ['users' => User::count(), 'workspaces' => Workspace::count(), 'projects' => Project::count(), 'tasks' => Card::count()]
            : ['users' => \App\Models\WorkspaceMember::whereIn('workspace_id', $workspaceIds)->distinct()->count('user_id'), 'workspaces' => $workspaceIds->count(), 'projects' => $projectIds->count(), 'tasks' => $taskCount];

        // Projects this admin can manage: all for super admin,
        // only owner/admin workspaces for everyone else.
        $projects = Project::query()
            ->when(! $user->is_super_admin, fn ($query) => $query->whereIn('workspace_id', $workspaceIds))
            ->with('workspace:id,name')
            ->latest()
            ->get(['id', 'name', 'workspace_id']);

        return response()->json([
            'scope' => $user->is_super_admin ? 'platform' : 'workspace',
            'metrics' => $metrics,
            'projects' => $projects->map(fn ($project) => [
                'id' => $project->id,
                'name' => $project->name,
                'workspace' => $project->workspace->name,
            ]),
            'workspaces' => $memberships->map(fn ($membership) => [
                'id' => $membership->workspace->id,
                'name' => $membership->workspace->name,
                'role' => $membership->role,
                'projects' => $membership->workspace->projects_count,
                'members' => $membership->workspace->memberships_count,
            ]),
        ]);
    }
}
