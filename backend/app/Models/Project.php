<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

// A project is a "board" that groups tasks inside one workspace.
#[Fillable(['workspace_id', 'name', 'background'])]
class Project extends Model
{
    // The workspace this board lives in.
    public function workspace(): BelongsTo
    {
        // workspace_id points at a row in workspaces.
        return $this->belongsTo(Workspace::class);
    }

    // The columns ("To do", "Done") on this board, left to right.
    public function lists(): HasMany
    {
        // A board has many lists, sorted by position.
        return $this->hasMany(ProjectList::class)->orderBy('position');
    }
}
