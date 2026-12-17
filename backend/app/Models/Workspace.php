<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

// A workspace is one team's separate area for their projects and tasks.
#[Fillable(['name', 'slug', 'owner_id'])]
class Workspace extends Model
{
    // The user who created this workspace.
    public function owner(): BelongsTo
    {
        // owner_id points at a row in the users table.
        return $this->belongsTo(User::class, 'owner_id');
    }

    // Every membership row for this workspace (one per person).
    public function memberships(): HasMany
    {
        // A workspace has many rows in workspace_members.
        return $this->hasMany(WorkspaceMember::class);
    }

    // Every user who belongs to this workspace.
    public function members(): BelongsToMany
    {
        // Go through workspace_members to reach users, and also load the role column.
        return $this->belongsToMany(User::class, 'workspace_members')->withPivot('role')->withTimestamps();
    }

    // The projects (boards) inside this workspace.
    public function projects(): HasMany
    {
        // A workspace has many projects.
        return $this->hasMany(Project::class);
    }
}
