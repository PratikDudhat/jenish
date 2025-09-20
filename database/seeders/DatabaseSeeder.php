<?php

namespace Database\Seeders;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            // Core system seeders
            PermissionSeeder::class,
            RoleSeeder::class,

            // User and business seeders
            UserSeeder::class,

            EmailTemplateSeeder::class,
        ]);
    }
}
