<?php

namespace App\Http\Controllers;

use App\Models\Card;
use App\Models\ProjectList;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CardController extends Controller
{
    // Add a card (task) to a list.
    public function store(Request $request, ProjectList $list): JsonResponse
    {
        // Confirm that the user can work in this column's workspace.
        // Stop with 403 if the user is not in the project's workspace.
        $request->user()->memberOf($list->project->workspace);

        // Check the title was sent; description is optional.
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'nullable|in:backlog,to_do,in_progress,in_review,completed',
            'priority' => 'nullable|in:low,medium,high,urgent',
            'due_date' => 'nullable|date',
            'assignee_id' => 'nullable|exists:users,id',
        ]);

        // Put the new card at the bottom of the list.
        $data['position'] = $list->cards()->count();
        // Use the column key as the initial task status.
        $data['status'] = $list->key === 'custom' ? 'backlog' : $list->key;

        // Create the card in this list.
        $card = $list->cards()->create($data);

        // Send the new card back with a 201 "created" status.
        return response()->json(['card' => $card], 201);
    }

    public function update(Request $request, Card $card): JsonResponse
    {
        // Confirm that the user can edit this card.
        $request->user()->memberOf($card->list->project->workspace);
        // Validate only the fields this endpoint can change.
        $data = $request->validate([
            'title' => 'sometimes|string|max:255', 'description' => 'nullable|string',
            'status' => 'sometimes|in:backlog,to_do,in_progress,in_review,completed',
            'priority' => 'sometimes|in:low,medium,high,urgent', 'due_date' => 'nullable|date',
            'assignee_id' => 'nullable|exists:users,id',
        ]);
        // Save the updated task fields.
        $card->update($data);
        return response()->json(['card' => $card]);
    }

    // Move a card to a different list, or to a new spot in the same list.
    public function move(Request $request, Card $card): JsonResponse
    {
        // Confirm that the user can move this card.
        // Stop with 403 if the user is not in the project's workspace.
        $request->user()->memberOf($card->list->project->workspace);

        // Check the target list id and position were sent.
        $data = $request->validate([
            'project_list_id' => 'required|exists:project_lists,id',
            'position' => 'required|integer|min:0',
        ]);

        // Find the requested destination column.
        $target = ProjectList::find($data['project_list_id']);
        // Keep the card inside the same project.
        abort_unless($target->project_id === $card->list->project_id, 422, 'The target list must be in the same project.');

        // Copy the destination status for standard columns.
        $data['status'] = $target->key === 'custom' ? $card->status : $target->key;
        // Save the new list, position, and status.
        $card->update($data);

        // Send the updated card back.
        return response()->json(['card' => $card]);
    }

    // Delete a card.
    public function destroy(Request $request, Card $card): JsonResponse
    {
        // Confirm that the user can delete this card.
        // Stop with 403 if the user is not in the project's workspace.
        $request->user()->memberOf($card->list->project->workspace);

        // Delete the card.
        $card->delete();

        // Confirm it is gone.
        return response()->json(['message' => 'Card deleted.']);
    }
}
