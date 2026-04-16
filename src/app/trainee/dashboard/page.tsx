import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { requireAuth } from '@/lib/auth';
import { PageHeader } from '@/components/layout/PageHeader';
import { DashboardCard } from '@/components/ui/DashboardCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getProgress } from '@/lib/progress';
import { getCourses } from '@/lib/courses';
import { getSimulations } from '@/lib/simulations';
import { getAlerts } from '@/lib/alerts';
import { formatRelativeTime } from '@/lib/utils';
import { traineeAssignments } from '@/data/mockData';
import type { Course, Simulation, Alert, TraineeProgress } from '@/types';
import {
  LayoutDashboard,
  BookOpen,
  Clock,
  Target,
  TrendingUp,
  AlertTriangle,
  Play,
  ChevronRight,
  Plane,
  Cpu,
  Bot,
  Loader2,
  ClipboardList,
  Video,
} from 'lucide-react';

export default function TraineeDashboardPage() {
  const navigate = useNavigate();
  const user = requireAuth();

  const [isLoading, setIsLoading] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [progress, setProgress] = useState<TraineeProgress | null>(null);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        const [coursesData, simulationsData, alertsData, progressData] = await Promise.all([
          getCourses(),
          getSimulations(),
          getAlerts({ unread: true }),
          getProgress(),
        ]);

        setCourses(coursesData);
        setSimulations(simulationsData);
        setAlerts(alertsData);
        // getProgress returns TraineeProgress for trainee
        setProgress(progressData as TraineeProgress);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user?.id]);

  if (!user) return null;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-iaf-sky">
        <Loader2 className="w-12 h-12 animate-spin text-iaf-gold mb-4" />
        <p className="text-lg font-medium">Synchronizing Mission Data...</p>
      </div>
    );
  }

  const inProgressCourses = (courses || []).filter(c => c.status === 'in-progress').slice(0, 3);
  const availableSimulations = (simulations || []).filter(s => s.status === 'available').slice(0, 3);
  const unreadAlerts = (alerts || []).filter(a => !a.isRead);

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Mission Dashboard"
        subtitle={`Welcome back, ${user.rank} ${user.name.split(' ').pop()}`}
        icon={LayoutDashboard}
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard
          title="Overall Progress"
          value={`${progress?.overallProgress ?? 0}%`}
          subtitle={`${progress?.completedModules ?? 0} of ${progress?.totalModules ?? 0} modules`}
          icon={TrendingUp}
          trend={{ value: 12, isPositive: true }}
        />
        <DashboardCard
          title="Readiness Score"
          value={progress?.readinessScore ?? 0}
          subtitle="Based on assessments & simulations"
          icon={Target}
          variant="glow"
        />
        <DashboardCard
          title="Simulation Hours"
          value={progress?.simulationHours ?? 0}
          subtitle="Total training time"
          icon={Clock}
        />
        <DashboardCard
          title="Courses Completed"
          value={`${progress?.completedCourses ?? 0}/${progress?.totalCourses ?? 0}`}
          subtitle="Active learning path"
          icon={BookOpen}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Continue Learning */}
        <div className="lg:col-span-2 space-y-6">
          {/* In Progress Courses */}
          <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg text-iaf-sky flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-iaf-gold" />
                Continue Learning
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/trainee/catalog')}
                className="text-iaf-gold hover:text-iaf-gold-light hover:bg-iaf-gold/10"
              >
                View All <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {inProgressCourses.length > 0 ? (
                inProgressCourses.map((course) => (
                  <div
                    key={course.id}
                    className="flex items-center gap-4 p-3 rounded-lg bg-iaf-navy-light/30 hover:bg-iaf-navy-light/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/trainee/module/${course.id}`)}
                  >
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-20 h-14 object-cover rounded-md"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-iaf-sky truncate">{course.title}</h4>
                      <p className="text-xs text-iaf-sky/50">{course.category}</p>
                      <div className="mt-2">
                        <ProgressBar value={course.progress} size="sm" showLabel={false} />
                      </div>
                    </div>
                    <Button size="sm" className="bg-iaf-gold hover:bg-iaf-gold-light text-iaf-navy-dark">
                      <Play className="w-4 h-4" />
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-iaf-sky/40 text-center py-4">No courses currently in progress.</p>
              )}
            </CardContent>
          </Card>

          {/* Assigned Training */}
          {traineeAssignments.length > 0 && (
            <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg text-iaf-sky flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-iaf-warning" />
                  Assigned Training
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/trainee/assignments')}
                  className="text-iaf-warning hover:text-iaf-warning hover:bg-iaf-warning/10"
                >
                  View All <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {traineeAssignments.slice(0, 2).map((assignment) => (
                  <div
                    key={assignment.id}
                    className="p-3 rounded-lg bg-iaf-navy-light/30 hover:bg-iaf-navy-light/50 transition-colors cursor-pointer"
                    onClick={() => navigate('/trainee/assignments')}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="text-sm font-medium text-iaf-sky">{assignment.title}</h4>
                        <p className="text-xs text-iaf-sky/40 mt-0.5">
                          By {assignment.instructorName} &bull; {assignment.videos.length} videos
                        </p>
                      </div>
                      <StatusBadge status={assignment.status} size="sm" showDot={false} />
                    </div>
                    <div className="flex items-center gap-3">
                      <ProgressBar value={assignment.progress} size="sm" showLabel={false} />
                      <span className="text-xs text-iaf-sky/50 shrink-0">{assignment.progress}%</span>
                    </div>
                    <div className="flex gap-2 mt-2">
                      {assignment.videos.slice(0, 3).map((video) => (
                        <div key={video.id} className="flex items-center gap-1 px-2 py-0.5 rounded bg-iaf-navy-light/50">
                          <Video className="w-3 h-3 text-iaf-cyan" />
                          <span className="text-[10px] text-iaf-sky/50 truncate max-w-[100px]">{video.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Available Simulations */}
          <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg text-iaf-sky flex items-center gap-2">
                <Plane className="w-5 h-5 text-iaf-cyan" />
                Mission Simulations
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/trainee/simulation')}
                className="text-iaf-cyan hover:text-iaf-cyan hover:bg-iaf-cyan/10"
              >
                View All <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {availableSimulations.length > 0 ? (
                availableSimulations.map((sim) => (
                  <div
                    key={sim.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-iaf-navy-light/30 hover:bg-iaf-navy-light/50 transition-colors cursor-pointer"
                    onClick={() => navigate('/trainee/simulation')}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-iaf-cyan/20 flex items-center justify-center">
                        <Plane className="w-5 h-5 text-iaf-cyan" />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-iaf-sky">{sim.title}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <StatusBadge status={sim.difficulty} size="sm" showDot={false} />
                          <span className="text-xs text-iaf-sky/50">{sim.duration}</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-iaf-cyan/50 text-iaf-cyan hover:bg-iaf-cyan/10"
                    >
                      Launch
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-iaf-sky/40 text-center py-4">No simulations currently available.</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-iaf-sky">Quick Launch</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start gap-3 border-iaf-navy-light text-iaf-sky hover:bg-iaf-gold/20 hover:border-iaf-gold hover:text-iaf-gold transition-all duration-200 group"
                onClick={() => navigate('/trainee/digital-twin')}
              >
                <Cpu className="w-4 h-4 text-iaf-gold group-hover:text-iaf-gold" />
                Digital Twin Explorer
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3 border-iaf-navy-light text-iaf-sky hover:bg-iaf-cyan/20 hover:border-iaf-cyan hover:text-iaf-cyan transition-all duration-200 group"
                onClick={() => navigate('/trainee/ai-assistant')}
              >
                <Bot className="w-4 h-4 text-iaf-cyan group-hover:text-iaf-cyan" />
                AI Training Assistant
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3 border-iaf-navy-light text-iaf-sky hover:bg-iaf-success/20 hover:border-iaf-success hover:text-iaf-success transition-all duration-200 group"
                onClick={() => navigate('/trainee/catalog')}
              >
                <BookOpen className="w-4 h-4 text-iaf-success group-hover:text-iaf-success" />
                Browse Course Catalog
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start gap-3 border-iaf-navy-light text-iaf-sky hover:bg-iaf-warning/20 hover:border-iaf-warning hover:text-iaf-warning transition-all duration-200 group"
                onClick={() => navigate('/trainee/assignments')}
              >
                <ClipboardList className="w-4 h-4 text-iaf-warning group-hover:text-iaf-warning" />
                My Assignments
              </Button>
            </CardContent>
          </Card>

          {/* Skills Overview */}
          <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-iaf-sky">Skill Progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {progress?.skills.slice(0, 4).map((skill) => (
                <div key={skill.name}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs text-iaf-sky/70">{skill.name}</span>
                    <span className="text-xs text-iaf-sky/50">{skill.level}/{skill.maxLevel}</span>
                  </div>
                  <ProgressBar
                    value={skill.level}
                    max={skill.maxLevel}
                    size="sm"
                    showLabel={false}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Alerts */}
          <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg text-iaf-sky flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-iaf-warning" />
                Alerts
              </CardTitle>
              {unreadAlerts.length > 0 && (
                <span className="px-2 py-0.5 bg-iaf-alert/20 text-iaf-alert text-xs rounded-full">
                  {unreadAlerts.length}
                </span>
              )}
            </CardHeader>
            <CardContent className="space-y-2">
              {alerts.slice(0, 3).map((alert) => (
                <div
                  key={alert.id}
                  className="p-3 rounded-lg bg-iaf-navy-light/30 border-l-2 border-iaf-warning"
                >
                  <div className="flex items-start gap-2">
                    <StatusBadge status={alert.type} size="sm" showDot={false} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-iaf-sky">{alert.title}</p>
                      <p className="text-xs text-iaf-sky/50 line-clamp-2">{alert.message}</p>
                      <p className="text-xs text-iaf-sky/30 mt-1">
                        {formatRelativeTime(alert.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              {alerts.length === 0 && (
                <p className="text-xs text-iaf-sky/40 text-center py-2">No active alerts.</p>
              )}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-iaf-sky">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {progress?.recentActivity.slice(0, 4).map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-iaf-gold mt-1.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-iaf-sky truncate">{activity.title}</p>
                    <p className="text-xs text-iaf-sky/50">
                      {formatRelativeTime(activity.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
              {!progress?.recentActivity.length && (
                <p className="text-xs text-iaf-sky/40 text-center py-2">No recent activity.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
