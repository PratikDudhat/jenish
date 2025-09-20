<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        $user = auth()->user();
    
        // Super admin always gets dashboard
        if ($user->type === 'superadmin' || $user->type === 'super admin') {
            return $this->renderDashboard();
        }
        
        // Check if user has dashboard permission (skip if permission doesn't exist)
        try {
            if ($user->hasPermissionTo('manage-dashboard')) {
                return $this->renderDashboard();
            }
        } catch (\Exception $e) {
            // Permission doesn't exist, continue to dashboard for authenticated users
            return $this->renderDashboard();
        }
        
        // Redirect to first available page
        return $this->redirectToFirstAvailablePage();
    }
    
    public function redirectToFirstAvailablePage()
    {
        $user = auth()->user();
        
        // Define available routes with their permissions in priority order
        $routes = [
            ['route' => 'users.index', 'permission' => 'manage-users'],
            ['route' => 'roles.index', 'permission' => 'manage-roles'],
            ['route' => 'companies.index', 'permission' => 'manage-companies'],
            ['route' => 'coupons.index', 'permission' => 'manage-coupons'],
            ['route' => 'currencies.index', 'permission' => 'manage-currencies'],
            ['route' => 'media-library', 'permission' => 'manage-media'],
            ['route' => 'permissions.index', 'permission' => 'manage-permissions'],
            ['route' => 'settings.index', 'permission' => 'manage-settings'],
        ];
        
        // Find first available route
        foreach ($routes as $routeData) {
            try {
                if ($user->hasPermissionTo($routeData['permission'])) {
                    return redirect()->route($routeData['route']);
                }
            } catch (\Exception $e) {
                // Permission might not exist, continue to next route
                continue;
            }
        }
        
        // Fallback: If no specific permissions found, logout user
        auth()->logout();
        return redirect()->route('login')->with('error', __('No access permissions found. Please contact your administrator.'));
    }
    
    private function renderDashboard()
    {
        $user = auth()->user();
        
        if ($user->type === 'superadmin' || $user->type === 'super admin') {
            return $this->renderSuperAdminDashboard();
        } else {
            return $this->renderCompanyDashboard();
        }
    }
    
    private function renderSuperAdminDashboard()
    {
        // Get system-wide statistics
        $totalCompanies = User::where('type', 'company')->count();
        $totalUsers = User::count();
        
        // Calculate monthly growth for companies
        $currentMonthCompanies = User::where('type', 'company')
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->count();
        $previousMonthCompanies = User::where('type', 'company')
            ->whereMonth('created_at', now()->subMonth()->month)
            ->whereYear('created_at', now()->subMonth()->year)
            ->count();
        $monthlyGrowth = $previousMonthCompanies > 0 
            ? round((($currentMonthCompanies - $previousMonthCompanies) / $previousMonthCompanies) * 100, 1)
            : ($currentMonthCompanies > 0 ? 100 : 0);
        
        $dashboardData = [
            'stats' => [
                'totalCompanies' => $totalCompanies,
                'totalUsers' => $totalUsers,
                'monthlyGrowth' => $monthlyGrowth,
            ],
            'recentActivity' => $this->getRecentSystemActivity(),
        ];


        
        return Inertia::render('superadmin/dashboard', [
            'dashboardData' => $dashboardData
        ]);
    }
    
    private function renderCompanyDashboard()
    {
        $user = auth()->user();
        
        // Get company-specific statistics
        $staffIds = User::where('created_by', $user->id)->pluck('id')->toArray();
        $staffIds = array_merge([$user->id], $staffIds);
        
        $totalUsers = count($staffIds);
        
        // Calculate monthly growth for users
        $currentMonthUsers = User::whereIn('id', $staffIds)
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->count();
        $previousMonthUsers = User::whereIn('id', $staffIds)
            ->whereMonth('created_at', now()->subMonth()->month)
            ->whereYear('created_at', now()->subMonth()->year)
            ->count();
        $monthlyGrowth = $previousMonthUsers > 0 
            ? round((($currentMonthUsers - $previousMonthUsers) / $previousMonthUsers) * 100, 1)
            : ($currentMonthUsers > 0 ? 100 : 0);
        
        $dashboardData = [
            'stats' => [
                'totalUsers' => $totalUsers,
                'monthlyGrowth' => $monthlyGrowth,
            ],

            'recentActivity' => $this->getRecentCompanyActivity($user),
            'topUsers' => User::whereIn('id', $staffIds)
                ->orderBy('created_at', 'desc')
                ->take(5)
                ->get()
                ->map(function ($user) {
                    return [
                        'id' => $user->id,
                        'name' => $user->name,
                        'email' => $user->email,
                        'created_at' => $user->created_at->diffForHumans(),
                    ];
                })
        ];


        
        return Inertia::render('dashboard', [
            'dashboardData' => $dashboardData
        ]);
    }
    
    /**
     * Get recent system activity for super admin dashboard
     */
    private function getRecentSystemActivity()
    {
        $activities = [];
        
        // Recent company registrations
        $recentCompanies = User::where('type', 'company')
            ->latest()
            ->take(3)
            ->get();
            
        foreach ($recentCompanies as $company) {
            $activities[] = [
                'id' => 'company_' . $company->id,
                'type' => 'company',
                'message' => 'New company "' . $company->name . '" registered',
                'time' => $company->created_at->diffForHumans(),
                'status' => 'success'
            ];
        }
        
        // Recent user registrations
        $recentUsers = User::where('type', '!=', 'superadmin')
            ->latest()
            ->take(3)
            ->get();
            
        foreach ($recentUsers as $user) {
            $activities[] = [
                'id' => 'user_activity_' . $user->id,
                'type' => 'user',
                'message' => 'User activity: ' . $user->name,
                'time' => $user->updated_at->diffForHumans(),
                'status' => 'info'
            ];
        }
        
        // Sort by creation time and take latest 5
        usort($activities, function($a, $b) {
            return strtotime($b['time']) - strtotime($a['time']);
        });
        
        return array_slice($activities, 0, 5);
    }
    
    /**
     * Get recent company activity for company dashboard
     */
    private function getRecentCompanyActivity($user)
    {
        $activities = [];
        $staffIds = User::where('created_by', $user->id)->pluck('id')->toArray();
        $staffIds = array_merge([$user->id], $staffIds);
        
        // Recent user activities
        $recentUsers = User::whereIn('id', $staffIds)
            ->where('id', '!=', $user->id)
            ->latest()
            ->take(5)
            ->get();
            
        foreach ($recentUsers as $recentUser) {
            $activities[] = [
                'id' => 'user_' . $recentUser->id,
                'type' => 'user',
                'message' => 'User activity: ' . $recentUser->name,
                'time' => $recentUser->updated_at->diffForHumans(),
                'status' => 'info'
            ];
        }
        
        // Sort by creation time and take latest 5
        usort($activities, function($a, $b) {
            return strtotime($b['time']) - strtotime($a['time']);
        });
        
        return array_slice($activities, 0, 5);
    }
}