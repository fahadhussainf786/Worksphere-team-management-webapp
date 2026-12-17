<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['workspace_id', 'plan_id', 'status', 'starts_at', 'ends_at'])]
class Subscription extends Model
{
    public function plan(): BelongsTo { return $this->belongsTo(Plan::class); }
}
