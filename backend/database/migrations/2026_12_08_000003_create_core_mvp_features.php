<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invitations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('workspace_id')->constrained()->cascadeOnDelete();
            $table->string('email');
            $table->string('role')->default('member');
            $table->string('token_hash')->unique();
            $table->timestamp('expires_at');
            $table->timestamp('accepted_at')->nullable();
            $table->timestamps();
        });

        Schema::table('cards', function (Blueprint $table) {
            $table->string('status')->default('backlog');
            $table->string('priority')->default('medium');
            $table->date('due_date')->nullable();
            $table->foreignId('assignee_id')->nullable()->constrained('users')->nullOnDelete();
        });

        Schema::table('password_reset_tokens', function (Blueprint $table) {
            $table->string('token_hash')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('password_reset_tokens', function (Blueprint $table) {
            $table->dropColumn('token_hash');
        });
        Schema::table('cards', function (Blueprint $table) {
            $table->dropForeign(['assignee_id']);
            $table->dropColumn(['status', 'priority', 'due_date', 'assignee_id']);
        });
        Schema::dropIfExists('invitations');
    }
};
