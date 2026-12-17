<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Create the three tables when the migration runs.
    public function up(): void
    {
        // A project ("board") groups tasks inside one workspace.
        Schema::create('projects', function (Blueprint $table) {
            // Auto-number id.
            $table->id();
            // Which workspace it belongs to; deleted with the workspace.
            $table->foreignId('workspace_id')->constrained()->cascadeOnDelete();
            // The board name, like "Website redesign".
            $table->string('name');
            // created_at and updated_at columns.
            $table->timestamps();
        });

        // A list is one column on the board, like "To do" or "Done".
        Schema::create('project_lists', function (Blueprint $table) {
            // Auto-number id.
            $table->id();
            // Which board it is on; deleted with the board.
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            // The column name.
            $table->string('name');
            // Where the column sits left-to-right on the board.
            $table->integer('position')->default(0);
            // created_at and updated_at columns.
            $table->timestamps();
        });

        // A card is one task sitting inside a list.
        Schema::create('cards', function (Blueprint $table) {
            // Auto-number id.
            $table->id();
            // Which list it sits in; deleted with the list.
            $table->foreignId('project_list_id')->constrained()->cascadeOnDelete();
            // The task title.
            $table->string('title');
            // Optional longer description.
            $table->text('description')->nullable();
            // Where the card sits top-to-bottom inside its list.
            $table->integer('position')->default(0);
            // created_at and updated_at columns.
            $table->timestamps();
        });
    }

    // Drop the tables when the migration is rolled back.
    public function down(): void
    {
        // Drop cards first, because they point at lists.
        Schema::dropIfExists('cards');
        // Then lists, because they point at projects.
        Schema::dropIfExists('project_lists');
        // Then projects.
        Schema::dropIfExists('projects');
    }
};
