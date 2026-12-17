<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Card;
use App\Models\Comment;
use App\Models\Notification;
use App\Models\Workspace;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CollaborationController extends Controller
{
    public function comments(Request $request, Card $card): JsonResponse
    {
        $request->user()->memberOf($card->list->project->workspace);
        return response()->json(['comments' => $card->comments()->with('user:id,name')->latest()->get()]);
    }

    public function addComment(Request $request, Card $card): JsonResponse
    {
        $workspace = $card->list->project->workspace;
        $request->user()->memberOf($workspace);
        $data = $request->validate(['body' => 'required|string|max:2000']);
        $comment = $card->comments()->create(['user_id' => $request->user()->id, 'body' => $data['body']]);
        ActivityLog::create(['workspace_id' => $workspace->id, 'user_id' => $request->user()->id, 'action' => 'commented', 'description' => "Comment added to {$card->title}"]);
        $workspace->members()->where('users.id', '!=', $request->user()->id)->get()->each(function ($member) use ($workspace, $card) {
            Notification::create(['user_id' => $member->id, 'workspace_id' => $workspace->id, 'message' => "New comment on {$card->title}"]);
        });
        return response()->json(['comment' => $comment->load('user:id,name')], 201);
    }

    public function activity(Request $request, Workspace $workspace): JsonResponse
    {
        $request->user()->memberOf($workspace);
        return response()->json(['activity' => ActivityLog::where('workspace_id', $workspace->id)->latest()->limit(50)->get()]);
    }

    public function notifications(Request $request): JsonResponse
    {
        return response()->json(['notifications' => Notification::where('user_id', $request->user()->id)->latest()->get()]);
    }

    public function readNotification(Request $request, Notification $notification): JsonResponse
    {
        abort_unless($notification->user_id === $request->user()->id, 403);
        $notification->update(['read_at' => now()]);
        return response()->json(['notification' => $notification]);
    }
}
