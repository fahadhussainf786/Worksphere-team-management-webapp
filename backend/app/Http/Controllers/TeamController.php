<?php

namespace App\Http\Controllers;

use App\Models\Invitation;
use App\Models\User;
use App\Models\Workspace;
use App\Models\WorkspaceMember;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class TeamController extends Controller
{
    public function members(Request $request, Workspace $workspace): JsonResponse
    {
        $request->user()->memberOf($workspace);
        return response()->json(['members' => $workspace->members()->select('users.id', 'name', 'email')->withPivot('role')->get()]);
    }

    public function invite(Request $request, Workspace $workspace): JsonResponse
    {
        $this->adminOnly($request, $workspace);
        $data = $request->validate(['email' => 'required|email', 'role' => 'required|in:admin,project_manager,member,client']);
        $token = Str::random(64);
        $invite = Invitation::create([
            'workspace_id' => $workspace->id, 'email' => $data['email'], 'role' => $data['role'],
            'token_hash' => Hash::make($token), 'expires_at' => now()->addDays(7),
        ]);
        return response()->json(['invitation' => ['id' => $invite->id, 'email' => $invite->email, 'token' => $token]], 201);
    }

    public function accept(Request $request): JsonResponse
    {
        $data = $request->validate(['token' => 'required|string']);
        $invite = Invitation::whereNull('accepted_at')->where('expires_at', '>', now())->get()->first(fn ($item) => Hash::check($data['token'], $item->token_hash));
        abort_unless($invite, 422, 'Invitation is invalid or expired.');
        $user = $request->user();
        abort_unless(strtolower($user->email) === strtolower($invite->email), 403, 'This invitation is for another email.');
        WorkspaceMember::firstOrCreate(['workspace_id' => $invite->workspace_id, 'user_id' => $user->id], ['role' => $invite->role]);
        $invite->update(['accepted_at' => now()]);
        return response()->json(['message' => 'Invitation accepted.']);
    }

    public function changeRole(Request $request, Workspace $workspace, User $user): JsonResponse
    {
        $this->adminOnly($request, $workspace);
        $data = $request->validate(['role' => 'required|in:admin,project_manager,member,client']);
        $member = $workspace->memberships()->where('user_id', $user->id)->firstOrFail();
        abort_if($member->role === 'owner', 422, 'Transfer ownership before changing the owner role.');
        $member->update(['role' => $data['role']]);
        return response()->json(['member' => $member->load('user:id,name,email')]);
    }

    private function adminOnly(Request $request, Workspace $workspace): void
    {
        $role = $workspace->memberships()->where('user_id', $request->user()->id)->value('role');
        abort_unless(in_array($role, ['owner', 'admin'], true), 403);
    }
}
