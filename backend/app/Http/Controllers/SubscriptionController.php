<?php

namespace App\Http\Controllers;

use App\Models\Plan;
use App\Models\Subscription;
use App\Models\Workspace;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SubscriptionController extends Controller
{
    public function plans(): JsonResponse
    {
        $this->ensurePlans();
        return response()->json(['plans' => Plan::orderBy('price_cents')->get()]);
    }

    public function show(Request $request, Workspace $workspace): JsonResponse
    {
        $request->user()->memberOf($workspace);
        $this->ensurePlans();
        $subscription = Subscription::firstOrCreate(['workspace_id' => $workspace->id], ['plan_id' => Plan::where('slug', 'free')->value('id'), 'starts_at' => now()]);
        return response()->json(['subscription' => $subscription->load('plan')]);
    }

    public function change(Request $request, Workspace $workspace): JsonResponse
    {
        $request->user()->memberOf($workspace);
        abort_unless($workspace->memberships()->where('user_id', $request->user()->id)->where('role', 'owner')->exists(), 403);
        $data = $request->validate(['plan_id' => 'required|exists:plans,id']);
        $subscription = Subscription::updateOrCreate(['workspace_id' => $workspace->id], ['plan_id' => $data['plan_id'], 'status' => 'active', 'starts_at' => now()]);
        return response()->json(['subscription' => $subscription->load('plan')]);
    }

    private function ensurePlans(): void
    {
        Plan::firstOrCreate(['slug' => 'free'], ['name' => 'Free', 'max_projects' => 3, 'max_members' => 5, 'price_cents' => 0]);
        Plan::firstOrCreate(['slug' => 'pro'], ['name' => 'Pro', 'max_projects' => 100, 'max_members' => 100, 'price_cents' => 1900]);
    }
}
