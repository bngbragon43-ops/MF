<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->string('reference')->unique();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('channel_id')->constrained('channels')->restrictOnDelete();
            $table->foreignId('destination_channel_id')->nullable()->constrained('channels')->restrictOnDelete();
            $table->foreignId('category_id')->nullable()->constrained('categories')->restrictOnDelete();
            $table->enum('type', ['revenu', 'depense', 'transfert']);
            $table->decimal('amount', 15, 2);
            $table->decimal('fees', 15, 2)->default(0);
            $table->text('description')->nullable();
            $table->enum('status', ['en_attente', 'confirmee', 'echouee'])->default('confirmee');
            $table->enum('verification_status', ['en_attente', 'verifiee', 'ecart_detecte'])->default('en_attente');
            $table->string('external_reference')->nullable();
            $table->dateTime('transaction_date');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
