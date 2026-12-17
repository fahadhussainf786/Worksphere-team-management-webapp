<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Create the tables when the migration runs.
    public function up(): void
    {
        // A workspace is one team's separate area (their projects, tasks, files).
        Schema::create('workspaces', function (Blueprint $table) {
            // Auto-number id.
            $table->id();
            // The workspace name, like "Acme Inc".
            $table->string('name');
            // Short URL-friendly name, like "acme-inc", unique across all workspaces.
            $table->string('slug')->unique();
            // The user who created it; deleted if that user is deleted.
            $table->foreignId('owner_id')->constrained('users')->cascadeOnDelete();
            // created_at and updated_at columns.
            $table->timestamps();
        });

        // The list of who is in which workspace, and what role they have.
        Schema::create('workspace_members', function (Blueprint $table) {
            // Auto-number id.
            $table->id();
            // Which workspace.
            $table->foreignId('workspace_id')->constrained()->cascadeOnDelete();
            // Which user.
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            // Their role in this workspace (owner, admin, project_manager, member, client).
            $table->string('role')->default('member');
            // created_at and updated_at columns.
            $table->timestamps();

            // A user can only be in the same workspace once.
            $table->unique(['workspace_id', 'user_id']);
        });
    }

    // Drop the tables when the migration is rolled back.
    public function down(): void
    {
        // Drop members first, because it points at workspaces.
        Schema::dropIfExists('workspace_members');
        // Then drop workspaces.
        Schema::dropIfExists('workspaces');
    }
};
