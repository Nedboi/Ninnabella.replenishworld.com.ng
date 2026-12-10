<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Here you may configure your settings for cross-origin resource sharing
    | or "CORS". This determines what cross-origin operations may execute
    | in web browsers. You are free to adjust these settings as needed.
    |
    | To learn more: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
    |
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => [
        'https://ninnaabellaapp.com.ng',
        'https://www.ninnaabellaapp.com.ng',
        'http://localhost:3000',
        'http://localhost:4002',
    ],

    'allowed_origins_patterns' => [
        // Vercel production alias + immutable preview deployments
        '#^https://ninnabella-replenishworld-com-ng\.vercel\.app$#',
        '#^https://ninnabella-replenishworld-com-ng-[a-z0-9-]+\.vercel\.app$#',
    ],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true,

];
