<?php

use Illuminate\Support\Facades\Route;

// Send the browser's backend root to the simple API health check.
Route::get('/', function () {
    return redirect('/api/v1/health');
});
