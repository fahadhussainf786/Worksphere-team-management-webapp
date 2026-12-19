<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

// A card is one task sitting inside a list.
#[Fillable(['project_list_id', 'title', 'description', 'position', 'status', 'priority', 'due_date', 'assignee_id'])]
class Card extends Model
{
    // The column this card sits in.
    public function list(): BelongsTo
    {
        // project_list_id points at a row in project_lists.
        return $this->belongsTo(ProjectList::class, 'project_list_id');
    }

    public function comments(): HasMany { return $this->hasMany(Comment::class); }

    // The teammate this card is assigned to (may be empty).
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }
}
