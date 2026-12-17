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
        $memberships = $user->workspaceMemberships()->with('workspace')->get();
        $workspaceIds = $memberships->pluck('workspace_id');
        $projectIds = Project::whereIn('workspace_id', $workspaceIds)->pluck('id');
        $taskCount = Card::whereHas('list', fn ($query) => $query->whereIn('project_id', $projectIds))->count();

        $metrics = $user->is_super_admin
            ? ['users' => User::count(), 'workspaces' => Workspace::count(), 'projects' => Project::count(), 'tasks' => Card::count()]
            : ['users' => $memberships->count(), 'workspaces' => $workspaceIds->count(), 'projects' => $projectIds->count(), 'tasks' => $taskCount];

        return response()->json([
            'scope' => $user->is_super_admin ? 'platform' : 'workspace',
            'metrics' => $metrics,
            'workspaces' => $memberships->map(fn ($membership) => [
                'id' => $membership->workspace->id,
                'name' => $membership->workspace->name,
                'role' => $membership->role,
                'projects' => $membership->workspace->projects()->count(),
                'members' => $membership->workspace->memberships()->count(),
            ]),
        ]);
    }
}
