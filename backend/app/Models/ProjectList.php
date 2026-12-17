<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

// A list is one column on a board, like "To do" or "Done".
#[Fillable(['project_id', 'name', 'key', 'position'])]
class ProjectList extends Model
{
    // The board this column belongs to.
    public function project(): BelongsTo
    {
        // project_id points at a row in projects.
        return $this->belongsTo(Project::class);
    }

    // The cards (tasks) in this column, top to bottom.
    public function cards(): HasMany
    {
        // A column has many cards, sorted by position.
        return $this->hasMany(Card::class)->orderBy('position');
    }
}
