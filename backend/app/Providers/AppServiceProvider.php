<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Rate limiter umum untuk API pembacaan data publik
        RateLimiter::for('api', function (Request $request) {
            return Limit::perMinute(90)->by($request->user()?->id ?: $request->ip());
        });

        // Rate limiter ketat untuk pengiriman formulir publik & login admin
        RateLimiter::for('submissions', function (Request $request) {
            return Limit::perMinute(10)->by($request->ip());
        });
    }
}