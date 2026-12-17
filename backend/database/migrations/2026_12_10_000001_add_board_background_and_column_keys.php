<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Store the selected visual theme on each project.
        Schema::table('projects', function (Blueprint $table) { $table->string('background')->default('aurora'); });
        // Store the stable status key for every board column.
        Schema::table('project_lists', function (Blueprint $table) { $table->string('key')->default('custom'); });
    }

    public function down(): void
    {
        // Remove the status key when rolling back.
        Schema::table('project_lists', function (Blueprint $table) { $table->dropColumn('key'); });
        // Remove the saved project theme when rolling back.
        Schema::table('projects', function (Blueprint $table) { $table->dropColumn('background'); });
    }
};
