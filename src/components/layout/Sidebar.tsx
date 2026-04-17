import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { getCurrentUser } from '@/lib/auth';
import type { User } from '@/types';
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  Cpu,
  Plane,
  Bot,
  Users,
  Calendar,
  Target,
  BarChart3,
  Shield,
  Settings,
  Lock,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Upload,
  Library,
  Brain,
  FileQuestion,
} from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: User['role'][];
}

const navItems: NavItem[] = [
  // Trainee Navigation
  { label: 'Dashboard', href: '/trainee/dashboard', icon: LayoutDashboard, roles: ['trainee'] },
  { label: 'Course Catalog', href: '/trainee/catalog', icon: BookOpen, roles: ['trainee'] },
  { label: 'My Progress', href: '/trainee/progress', icon: GraduationCap, roles: ['trainee'] },
  { label: 'Digital Twin', href: '/trainee/digital-twin', icon: Cpu, roles: ['trainee'] },
  { label: 'Simulation', href: '/trainee/simulation', icon: Plane, roles: ['trainee'] },
  { label: 'Document Library', href: '/trainee/documents', icon: Library, roles: ['trainee'] },
  { label: 'Knowledge Base', href: '/trainee/knowledge', icon: Brain, roles: ['trainee'] },
  { label: 'Assessment Center', href: '/trainee/quiz', icon: FileQuestion, roles: ['trainee'] },
  { label: 'AI Assistant', href: '/trainee/ai-assistant', icon: Bot, roles: ['trainee'] },
  { label: 'Assignments', href: '/trainee/assignments', icon: ClipboardList, roles: ['trainee'] },

  // Instructor Navigation
  { label: 'Dashboard', href: '/instructor/dashboard', icon: LayoutDashboard, roles: ['instructor'] },
  { label: 'Trainees', href: '/instructor/trainees', icon: Users, roles: ['instructor'] },
  { label: 'Upload & Assign', href: '/instructor/content', icon: Upload, roles: ['instructor'] },
  { label: 'Sessions', href: '/instructor/sessions', icon: Calendar, roles: ['instructor'] },
  { label: 'Scenarios', href: '/instructor/scenarios', icon: Target, roles: ['instructor'] },
  { label: 'Analytics', href: '/instructor/analytics', icon: BarChart3, roles: ['instructor'] },

  // Admin Navigation
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard, roles: ['admin'] },
  { label: 'Users', href: '/admin/users', icon: Users, roles: ['admin'] },
  { label: 'Roles', href: '/admin/roles', icon: Shield, roles: ['admin'] },
  { label: 'Security', href: '/admin/security', icon: Lock, roles: ['admin'] },
  { label: 'System', href: '/admin/system', icon: Settings, roles: ['admin'] },
  { label: 'Audit Logs', href: '/admin/audit', icon: ClipboardList, roles: ['admin'] },
];

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

type RoleAccent = {
  label: string;
  badge: string;
  active: string;
  activeIcon: string;
  activeBorder: string;
  dot: string;
};

const roleConfig: Record<string, RoleAccent> = {
  admin: {
    label: 'Admin Control',
    badge: 'bg-af-blue/10 text-af-blue border border-af-blue/20',
    active: 'bg-af-blue/10 text-af-blue',
    activeIcon: 'text-af-blue',
    activeBorder: 'border-af-blue',
    dot: 'bg-af-blue',
  },
  instructor: {
    label: 'Instructor Console',
    badge: 'bg-af-orange/10 text-af-orange border border-af-orange/20',
    active: 'bg-af-orange/10 text-af-orange',
    activeIcon: 'text-af-orange',
    activeBorder: 'border-af-orange',
    dot: 'bg-af-orange',
  },
  trainee: {
    label: 'Trainee Portal',
    badge: 'bg-af-green/10 text-af-green border border-af-green/20',
    active: 'bg-af-green/10 text-af-green',
    activeIcon: 'text-af-green',
    activeBorder: 'border-af-green',
    dot: 'bg-af-green',
  },
};

export function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(getCurrentUser());
  }, []);

  const filteredNavItems = navItems.filter(item =>
    user && item.roles.includes(user.role)
  );

  const accent = user ? (roleConfig[user.role] ?? roleConfig.trainee) : roleConfig.trainee;

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen flex flex-col',
        'bg-sidebar-background border-r border-sidebar-border',
        'transition-all duration-300 ease-in-out',
        isCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* ── Header ── */}
      <div className={cn(
        'flex items-center h-16 px-4 border-b border-sidebar-border flex-shrink-0',
        isCollapsed ? 'justify-center' : 'justify-between'
      )}>
        {!isCollapsed && (
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative flex-shrink-0">
              <div className="w-9 h-9 rounded-xl bg-af-blue flex items-center justify-center shadow-lg shadow-af-blue/30">
                <Plane className="w-5 h-5 text-white" />
              </div>
              <div className={cn('absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#0B1120]', accent.dot)} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-sidebar-foreground tracking-wide truncate">IAF TRAINING</p>
              <p className="text-[10px] text-slate-500 truncate">{accent.label}</p>
            </div>
          </div>
        )}

        {isCollapsed && (
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-af-blue flex items-center justify-center shadow-lg shadow-af-blue/30">
              <Plane className="w-5 h-5 text-white" />
            </div>
            <div className={cn('absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#0B1120]', accent.dot)} />
          </div>
        )}

        {!isCollapsed && (
          <button
            onClick={onToggle}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors flex-shrink-0"
            title="Collapse sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Expand toggle when collapsed */}
      {isCollapsed && (
        <button
          onClick={onToggle}
          className="absolute -right-3 top-[4.5rem] z-50 w-6 h-6 rounded-full bg-sidebar-background border border-sidebar-border flex items-center justify-center text-slate-400 hover:text-af-blue hover:bg-af-blue/10 transition-colors shadow-md"
          title="Expand sidebar"
        >
          <ChevronRight className="w-3 h-3" />
        </button>
      )}

      {/* ── Navigation ── */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5">
        {!isCollapsed && (
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500">
            Navigation
          </p>
        )}

        {filteredNavItems.map((item) => {
          const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');

          return (
            <Link
              key={item.href}
              to={item.href}
              title={isCollapsed ? item.label : undefined}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group relative',
                isCollapsed && 'justify-center',
                isActive
                  ? cn(accent.active, 'border-l-[3px]', accent.activeBorder)
                  : 'text-slate-500 hover:text-af-blue hover:bg-af-blue/5 border-l-[3px] border-transparent'
              )}
            >
              <item.icon className={cn(
                'flex-shrink-0 transition-colors',
                isCollapsed ? 'w-5 h-5' : 'w-4 h-4',
                isActive ? accent.activeIcon : 'text-slate-500 group-hover:text-slate-200'
              )} />
              {!isCollapsed && (
                <span className="text-sm font-medium truncate">{item.label}</span>
              )}

              {/* Tooltip for collapsed state */}
              {isCollapsed && (
                <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-[#1a2235] text-white text-xs rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-lg border border-white/[0.08] z-50">
                  {item.label}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* ── Footer ── */}
      <div className="flex-shrink-0 border-t border-sidebar-border p-3">
        {user && !isCollapsed && (
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/[0.04] transition-colors mb-2">
            <div className="relative flex-shrink-0">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-white/10"
              />
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-af-green rounded-full border-2 border-[#0B1120]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-sidebar-foreground truncate">{user.name}</p>
              <p className="text-[11px] text-slate-500 truncate">{user.rank}</p>
            </div>
            <span className={cn(
              'text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider flex-shrink-0',
              accent.badge
            )}>
              {user.role}
            </span>
          </div>
        )}

        {user && isCollapsed && (
          <div className="flex justify-center mb-2">
            <div className="relative">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-white/10"
                title={user.name}
              />
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-af-green rounded-full border-2 border-[#0B1120]" />
            </div>
          </div>
        )}

        <button
          onClick={() => {
            import('@/lib/auth').then(({ logout }) => {
              logout();
              window.location.href = '/login';
            });
          }}
          className={cn(
            'flex items-center gap-2.5 w-full px-3 py-2 rounded-lg',
            'text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150 text-sm',
            isCollapsed && 'justify-center'
          )}
          title={isCollapsed ? 'Logout' : undefined}
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!isCollapsed && <span className="font-medium">Logout</span>}
        </button>
      </div>
    </aside>
  );
}
