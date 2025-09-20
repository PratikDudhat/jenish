import React from 'react';
import { PageTemplate } from '@/components/page-template';
import { RefreshCw, Users, Activity, HardDrive, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useTranslation } from 'react-i18next';
import { Link, usePage } from '@inertiajs/react';
import { DashboardOverview } from '@/components/dashboard/dashboard-overview';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { usePermissions } from '@/components/PermissionGate';

interface CompanyDashboardData {
  stats: {
    totalUsers: number;
    monthlyGrowth: number;
  };
  topUsers: Array<{
    id: number;
    name: string;
    email: string;
    created_at: string;
  }>;
}

interface PageAction {
  label: string;
  icon: React.ReactNode;
  variant: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  onClick: () => void;
}

export default function Dashboard({ dashboardData }: { dashboardData: CompanyDashboardData }) {
  const { t } = useTranslation();
  const { auth } = usePage().props as any;
  const { hasPermission } = usePermissions();

  const pageActions: PageAction[] = [
    {
      label: t('Refresh'),
      icon: <RefreshCw className="h-4 w-4" />,
      variant: 'outline',
      onClick: () => window.location.reload()
    }
  ];

  const stats = {
    totalUsers: Number(dashboardData?.stats?.totalUsers) || 0,
    monthlyGrowth: Number(dashboardData?.stats?.monthlyGrowth) || 0
  };

  const topUsers = dashboardData?.topUsers || [];



  return (
    <PageTemplate 
      title={t('Dashboard')}
      url="/dashboard"
      actions={pageActions}
    >
      <div className="space-y-6">
        {/* Key Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{t('Total Users')}</p>
                  <h3 className="mt-2 text-2xl font-bold">{stats.totalUsers.toLocaleString()}</h3>
                </div>
                <div className="rounded-full bg-blue-100 p-3 dark:bg-blue-900">
                  <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{t('Monthly Growth')}</p>
                  <h3 className="mt-2 text-2xl font-bold">+{Number(stats.monthlyGrowth) || 0}%</h3>
                </div>
                <div className="rounded-full bg-emerald-100 p-3 dark:bg-emerald-900">
                  <Activity className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Users */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                    <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  {t('Recent Users')}
                </div>
                <Badge variant="secondary" className="text-xs">
                 {topUsers.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2 mb-6">
                {topUsers.slice(0, 6).map((user, index) => (
                  <div key={index} className="group flex items-start gap-3 p-3 rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 dark:hover:from-blue-950/20 dark:hover:to-indigo-950/20 transition-all duration-200 cursor-pointer border border-transparent hover:border-blue-200 dark:hover:border-blue-800">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 flex items-center justify-center flex-shrink-0">
                      <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate text-gray-900 dark:text-gray-100 mb-1">
                            {user.name}
                          </p>
                          <p className="text-xs text-muted-foreground truncate mb-1">
                            {user.email}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {user.created_at}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link href={route('users.index')}>
                    <Users className="h-3 w-3 mr-1" />
                    {t('Manage Users')}
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
          
          {/* Storage Used Chart */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <HardDrive className="h-4 w-4" />
                {t('Storage Usage')}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {(() => {
                let userStorageUsed = Number(auth.user?.storage_limit) || 0; // in bytes
                const defaultStorageLimit = 1024 * 1024 * 1024; // 1GB default
                
                if ((window as any).isDemo) {
                  const demoStorageUsedBytes = 0.7 * 1024 * 1024 * 1024; // 0.7 GB in bytes
                  userStorageUsed = Math.min(demoStorageUsedBytes, defaultStorageLimit);
                }
                const usedPercentage = userStorageUsed > 0 ? Math.max(Math.min(Math.round((Number(userStorageUsed) / Number(defaultStorageLimit)) * 100), 100), 1) : 0;
                const remainingPercentage = Math.max(100 - usedPercentage, 0);
                
                // Dynamic storage unit display
                const formatStorage = (bytes: number) => {
                  const numBytes = Number(bytes) || 0;
                  if (numBytes < 1024) return `${numBytes} B`;
                  if (numBytes < 1024 * 1024) return `${(numBytes / 1024).toFixed(1)} KB`;
                  if (numBytes < 1024 * 1024 * 1024) return `${(numBytes / (1024 * 1024)).toFixed(1)} MB`;
                  return `${(numBytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
                };
                
                const usedStorage = formatStorage(userStorageUsed);
                const totalGB = '1.0'; // 1GB default
                const remainingBytes = defaultStorageLimit - userStorageUsed;
                const remainingStorage = formatStorage(remainingBytes);
                
                return (
                  <>
                    <div className="flex items-center justify-center mb-4 relative">
                      <PieChart width={120} height={120}>
                        <Pie
                          data={[
                            { name: 'Used', value: usedPercentage },
                            { name: 'Free', value: remainingPercentage }
                          ]}
                          cx={60}
                          cy={60}
                          innerRadius={35}
                          outerRadius={50}
                          dataKey="value"
                        >
                          <Cell fill="var(--theme-color)" />
                          <Cell fill="#e5e7eb" />
                        </Pie>
                        <Tooltip formatter={(value) => [`${value}%`, 'Storage']} />
                      </PieChart>
                      <div className="absolute flex flex-col items-center">
                        <span className="text-lg font-bold text-primary">
                          {usedPercentage}%
                        </span>
                        <span className="text-xs text-muted-foreground">{t("Used")}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">{t('Used Storage')}</span>
                        <span className="font-medium">{usedStorage}</span>
                      </div>
                      <Progress value={usedPercentage} className="h-2" />
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">{t('Available')}</span>
                        <span className="font-medium">{remainingStorage}</span>
                      </div>
                      
                      <div className="pt-2 border-t text-center">
                        <p className="text-xs text-muted-foreground">
                          {t('{{used}} of {{total}} GB used', { used: usedStorage, total: totalGB })}
                        </p>
                      </div>
                    </div>
                  </>
                );
              })()}
            </CardContent>
          </Card>

        </div>



        {/* Feature Overview */}
        <DashboardOverview userType="company" stats={stats} />
      </div>
    </PageTemplate>
  );
}