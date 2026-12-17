<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectList;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ListController extends Controller
{
    // Add a column (list) to a board.
    public function store(Request $request, Project $project): JsonResponse
    {
        // Confirm that the user can add a column to this project.
        // Stop with 403 if the user is not in the project's workspace.
        $request->user()->memberOf($project->workspace);

        // Check the name was sent.
        $data = $request->validate([
            'name' => 'required|string|max:255',
        ]);

        // Put the new column at the far right.
        // Mark user-created columns as custom statuses.
        $data['key'] = 'custom';
        $data['position'] = $project->lists()->count();

        // Create the list on this board.
        $list = $project->lists()->create($data);

        // Send the new list back with a 201 "created" status.
        return response()->json(['list' => $list], 201);
    }

    // Delete a column (and its cards, because of the database cascade).
    public function destroy(Request $request, ProjectList $list): JsonResponse
    {
        // Stop with 403 if the user is not in the project's workspace.
        $request->user()->memberOf($list->project->workspace);

        // Delete the column.
        $list->delete();

        // Confirm it is gone.
        return response()->json(['message' => 'List deleted.']);
    }
}
