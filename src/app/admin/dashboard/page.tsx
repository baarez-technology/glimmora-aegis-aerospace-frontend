import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  const navigate = useNavigate();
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
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-af-navy">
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
          <Card className="bg-white border-af-gray-light">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg text-af-navy flex items-center gap-2">
                <Server className="w-5 h-5 text-af-blue" />
                System Services
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/admin/system')}
                className="text-af-blue hover:text-af-midnight hover:bg-af-blue/10"
              >
                Manage <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {systemStatus.map((service) => (
                  <div
                    key={service.service}
                    className="flex items-center justify-between p-3 rounded-lg bg-af-gray-light/30"
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        service.status === 'operational' && 'bg-af-green',
                        service.status === 'degraded' && 'bg-af-yellow',
                        service.status === 'down' && 'bg-af-orange'
                      )} />
                      <span className="text-sm text-af-navy">{service.service}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-af-midnight/50">{service.uptime} uptime</span>
                      <StatusBadge status={service.status} size="sm" showDot={false} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Audit Logs */}
          <Card className="bg-white border-af-gray-light">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg text-af-navy flex items-center gap-2">
                <Terminal className="w-5 h-5 text-af-blue" />
                Recent Activity Logs
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/admin/audit')}
                className="text-af-blue hover:text-af-midnight hover:bg-af-blue/10"
              >
                View All <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {dashboardData?.recentAuditLogs.slice(0, 5).map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center gap-4 p-3 rounded-lg bg-af-gray-light/30 hover:bg-af-gray-light/60 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-af-gray-light flex items-center justify-center flex-shrink-0">
                      <Activity className="w-4 h-4 text-af-midnight/60" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-af-navy">{log.action}</span>
                        <span className="text-xs text-af-midnight/50">• {log.module}</span>
                      </div>
                      <p className="text-xs text-af-midnight/60 truncate">{log.details}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-af-midnight/70">{log.userName}</p>
                      <p className="text-xs text-af-midnight/40">{formatRelativeTime(log.timestamp)}</p>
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
          <Card className="bg-white border-af-gray-light">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-af-navy">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start gap-3 border-af-gray-light text-af-navy hover:bg-af-blue/10 hover:border-af-blue/50 hover:text-af-blue transition-all duration-200"
                onClick={() => navigate('/admin/users')}
              >
                <Users className="w-4 h-4 text-af-blue" />
                Manage Users
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3 border-af-gray-light text-af-navy hover:bg-af-blue/10 hover:border-af-blue/50 hover:text-af-blue transition-all duration-200"
                onClick={() => navigate('/admin/roles')}
              >
                <Shield className="w-4 h-4 text-af-blue" />
                Configure Roles
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3 border-af-gray-light text-af-navy hover:bg-af-green/10 hover:border-af-green/50 hover:text-af-green transition-all duration-200"
                onClick={() => navigate('/admin/security')}
              >
                <Lock className="w-4 h-4 text-af-green" />
                Security Settings
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3 border-af-gray-light text-af-navy hover:bg-af-yellow/10 hover:border-af-yellow/50 hover:text-af-midnight transition-all duration-200"
                onClick={() => navigate('/admin/system')}
              >
                <Settings className="w-4 h-4 text-af-midnight/60" />
                System Config
              </Button>
            </CardContent>
          </Card>

          {/* Role Summary */}
          <Card className="bg-white border-af-gray-light">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-af-navy">Role Distribution</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {roles.map((role) => (
                <div
                  key={role.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-af-gray-light/30"
                >
                  <div>
                    <p className="text-sm font-medium text-af-navy">{role.name}</p>
                    <p className="text-xs text-af-midnight/50">{role.permissions.length} permissions</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-af-midnight/40" />
                    <span className="text-sm text-af-navy">{role.userCount}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Security Alerts */}
          <Card className="bg-white border-af-gray-light">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-af-navy flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-af-orange" />
                Security Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-af-green/10 border border-af-green/20">
                <CheckCircle className="w-5 h-5 text-af-green" />
                <div>
                  <p className="text-sm text-af-navy">All Systems Secure</p>
                  <p className="text-xs text-af-midnight/50">No security threats detected</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-af-yellow/10 border border-af-yellow/20">
                <Clock className="w-5 h-5 text-af-midnight/60" />
                <div>
                  <p className="text-sm text-af-navy">Session Timeout</p>
                  <p className="text-xs text-af-midnight/50">Auto-logout in 15 minutes</p>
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
