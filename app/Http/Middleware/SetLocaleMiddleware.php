<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\File;

class SetLocaleMiddleware
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next)
    {
        // Determine the locale
        $locale = $this->determineLocale($request);

        // Set the application locale
        App::setLocale($locale);

        // Load workdo package translations
        $this->loadTranslations($locale);

        return $next($request);
    }

    /**
     * Determine the appropriate locale for the request
     */
    private function determineLocale(Request $request): string
    {
        // Check for locale in cookie first
        $cookieLocale = Cookie::get('app_language');
        if ($cookieLocale && $this->isValidLocale($cookieLocale)) {
            return $cookieLocale;
        }

        // Check authenticated user's language preference
        if (auth()->check() && auth()->user()->lang) {
            $userLocale = auth()->user()->lang;
            if ($this->isValidLocale($userLocale)) {
                return $userLocale;
            }
        }

        // For auth pages, use superadmin's language
        if ($request->is('login', 'register', 'password/*', 'email/*')) {
            $superAdmin = \App\Models\User::where('type', 'superadmin')->first();
            if ($superAdmin && $superAdmin->lang && $this->isValidLocale($superAdmin->lang)) {
                return $superAdmin->lang;
            }
        }

        // Default to English
        return 'en';
    }

    /**
     * Check if a locale is valid (has translation file)
     */
    private function isValidLocale(string $locale): bool
    {
        return File::exists(resource_path("lang/{$locale}.json"));
    }

    /**
     * Load workdo package translations into Laravel's translation system
     */
    private function loadTranslations(string $locale): void
    {
        // Skip database queries during installation
        if (!file_exists(storage_path('installed'))) {
            return;
        }
    }
}
