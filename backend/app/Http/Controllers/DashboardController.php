<?php

namespace App\Http\Controllers;

use App\Models\Card;
use App\Models\Workspace;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function show(Request $request, Workspace $workspace): JsonResponse
    {
        $request->user()->memberOf($workspace);
        $projectIds = $workspace->projects()->pluck('id');
        $taskQuery = Card::whereHas('list', fn ($query) => $query->whereIn('project_id', $projectIds));
        return response()->json(['stats' => [
            'projects' => $projectIds->count(),
            'tasks' => (clone $taskQuery)->count(),
            'open_tasks' => (clone $taskQuery)->where('status', '!=', 'completed')->count(),
            'completed_tasks' => (clone $taskQuery)->where('status', 'completed')->count(),
        ]]);
    }
}
