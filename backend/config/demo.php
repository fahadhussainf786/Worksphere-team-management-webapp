<?php

// Settings for the public "Explore live project" workspace.
// The demo login endpoint signs visitors in as this one account,
// so its email lives in config instead of being hard-coded in controllers.
return [
    // The email of the shared demo account created by DemoWorkspaceSeeder.
    // Can be overridden in .env with DEMO_USER_EMAIL.
    'email' => env('DEMO_USER_EMAIL', 'alex.morgan@northwindstudio.com'),

    // The slug of the demo workspace, used by the seeder to reset it.
    'workspace_slug' => env('DEMO_WORKSPACE_SLUG', 'northwind-studio'),
];
