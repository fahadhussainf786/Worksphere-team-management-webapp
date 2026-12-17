<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

// One row = one person's membership in one workspace, plus their role there.
#[Fillable(['workspace_id', 'user_id', 'role'])]
class WorkspaceMember extends Model
{
    // The workspace this row belongs to.
    public function workspace(): BelongsTo
    {
        // workspace_id points at a row in the workspaces table.
        return $this->belongsTo(Workspace::class);
    }

    // The user this row belongs to.
    public function user(): BelongsTo
    {
        // user_id points at a row in the users table.
        return $this->belongsTo(User::class);
    }
}
