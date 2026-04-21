'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/layout/PageHeader';
import { DashboardCard } from '@/components/ui/DashboardCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getAdminDashboard, getSystemStatus, type AdminDashboardData } from '@/lib/admin';
import { getRoles } from '@/lib/admin';
import { formatRelativeTime } from '@/lib/utils';
import type { Role, SystemStatus } from '@/types';
import {
  LayoutDashboard,
  Users,
  Shield,
  Settings,
  Activity,
  Server,
  Lock,
  AlertTriangle,
  CheckCircle,
  Clock,
  ChevronRight,
  Terminal,
  Loader2,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<AdminDashboardData | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [systemStatus, setSystemStatus] = useState<SystemStatus[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dash, rolesData, statusData] = await Promise.all([
          getAdminDashboard(),
          getRoles(),
          getSystemStatus(),
        ]);
        setDashboardData(dash);
        setRoles(rolesData);
        setSystemStatus(statusData);
      } catch (error) {
        console.error('Failed to fetch admin data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-500">
        <Loader2 className="w-12 h-12 animate-spin text-af-blue mb-4" />
        <p className="text-lg font-medium">Loading Security Console...</p>
      </div>
    );
  }

  const activeServices = systemStatus.filter(s => s.status === 'operational').length;
  const degradedServices = systemStatus.filter(s => s.status === 'degraded').length;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Admin Control Center"
        subtitle="System administration and security management"
        icon={LayoutDashboard}
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard
          title="Total Users"
          value={dashboardData?.totalUsers ?? 0}
          subtitle="Active platform users"
          icon={Users}
        />
        <DashboardCard
          title="Roles Configured"
          value={roles.length}
          subtitle="Access control roles"
          icon={Shield}
        />
        <DashboardCard
          title="System Status"
          value={`${activeServices}/${systemStatus.length}`}
          subtitle="Services operational"
          icon={Server}
          variant={degradedServices > 0 ? 'warning' : 'success'}
        />
        <DashboardCard
          title="Security Score"
          value="98%"
          subtitle="Platform security rating"
          icon={Lock}
          variant="glow"
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* System Status */}
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg text-slate-900 flex items-center gap-2">
                <Server className="w-5 h-5 text-af-blue" />
                System Services
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/admin/system')}
                className="text-af-blue hover:text-af-blue/80 hover:bg-af-blue/10"
              >
                Manage <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {systemStatus.map((service) => (
                  <div
                    key={service.service}
                    className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100"
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        service.status === 'operational' && 'bg-af-green',
                        service.status === 'degraded' && 'bg-af-yellow',
                        service.status === 'down' && 'bg-af-orange'
                      )} />
                      <span className="text-sm text-slate-900">{service.service}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-slate-400">{service.uptime} uptime</span>
                      <StatusBadge status={service.status} size="sm" showDot={false} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Audit Logs */}
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg text-slate-900 flex items-center gap-2">
                <Terminal className="w-5 h-5 text-af-blue" />
                Recent Activity Logs
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/admin/audit')}
                className="text-af-blue hover:text-af-blue/80 hover:bg-af-blue/10"
              >
                View All <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {dashboardData?.recentAuditLogs.slice(0, 5).map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center gap-4 p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center flex-shrink-0">
                      <Activity className="w-4 h-4 text-slate-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">{log.action}</span>
                        <span className="text-xs text-slate-400">• {log.module}</span>
                      </div>
                      <p className="text-xs text-slate-400 truncate">{log.details}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-600 font-medium">{log.userName}</p>
                      <p className="text-xs text-slate-500">{formatRelativeTime(log.timestamp)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-slate-900">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start gap-3 border-slate-200 text-slate-700 hover:bg-af-blue/10 hover:border-af-blue/50 hover:text-af-blue transition-all duration-200"
                onClick={() => router.push('/admin/users')}
              >
                <Users className="w-4 h-4 text-af-blue" />
                Manage Users
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3 border-slate-200 text-slate-700 hover:bg-af-blue/10 hover:border-af-blue/50 hover:text-af-blue transition-all duration-200"
                onClick={() => router.push('/admin/roles')}
              >
                <Shield className="w-4 h-4 text-af-blue" />
                Configure Roles
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3 border-slate-200 text-slate-700 hover:bg-af-green/10 hover:border-af-green/50 hover:text-af-green transition-all duration-200"
                onClick={() => router.push('/admin/security')}
              >
                <Lock className="w-4 h-4 text-af-green" />
                Security Settings
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3 border-slate-200 text-slate-700 hover:bg-af-yellow/10 hover:border-af-yellow/50 hover:text-slate-600 transition-all duration-200"
                onClick={() => router.push('/admin/system')}
              >
                <Settings className="w-4 h-4 text-slate-500" />
                System Config
              </Button>
            </CardContent>
          </Card>

          {/* Role Summary */}
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-slate-900">Role Distribution</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {roles.map((role) => (
                <div
                  key={role.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{role.name}</p>
                    <p className="text-xs text-slate-400">{role.permissions.length} permissions</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-500" />
                    <span className="text-sm font-bold text-slate-900">{role.userCount}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Security Alerts */}
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-af-orange" />
                Security Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-af-green/10 border border-af-green/30">
                <CheckCircle className="w-5 h-5 text-af-green" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">All Systems Secure</p>
                  <p className="text-xs text-slate-500">No security threats detected</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-af-yellow/10 border border-af-yellow/30">
                <Clock className="w-5 h-5 text-slate-400" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Session Timeout</p>
                  <p className="text-xs text-slate-500">Auto-logout in 15 minutes</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
