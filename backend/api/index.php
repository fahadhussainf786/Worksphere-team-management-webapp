<?php

// Vercel entry point must live in api folder, but Laravel routes also start with /api.
// Tell Laravel the script is at root, so /api/v1/... routes match correctly.
$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['PHP_SELF'] = '/index.php';

// Forward every request to Laravel normal front controller.
require __DIR__ . '/../public/index.php';
