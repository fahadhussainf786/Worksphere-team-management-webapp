<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    // Every workspace this user belongs to (one row per membership).
    public function workspaceMemberships(): HasMany
    {
        // A user has many rows in workspace_members.
        return $this->hasMany(WorkspaceMember::class);
    }

    // Check that this user is a member of a workspace; stop with 403 if not.
    public function memberOf(Workspace|int $workspace): void
    {
        // Accept a workspace or just its id, so callers that
        // already know the id skip one extra database query.
        $workspaceId = $workspace instanceof Workspace ? $workspace->id : $workspace;
        // Look for a membership row joining this user and this workspace.
        $isMember = $this->workspaceMemberships()
            ->where('workspace_id', $workspaceId)
            ->exists();

        // If the row is missing, the user has no business here.
        if (! $isMember) {
            // Send a 403 "forbidden" error and stop the request.
            abort(403, 'You are not a member of this workspace.');
        }
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
}
