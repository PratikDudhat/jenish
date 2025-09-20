<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Schema;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Register our AssetServiceProvider
        $this->app->register(AssetServiceProvider::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Schema::defaultStringLength(191);

        // Configure dynamic storage disks
        $this->app->booted(function () {
            try {
                if (!app()->runningInConsole() && auth()->check()) {
                    \App\Services\DynamicStorageService::configureDynamicDisks();
                }
            } catch (\Exception $e) {
                // Silently fail during migrations or when database is not ready
            }
        });
    }
}
