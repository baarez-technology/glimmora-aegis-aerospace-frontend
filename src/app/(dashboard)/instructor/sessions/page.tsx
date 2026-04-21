'use client';

import { useState, useEffect, useRef } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { trainingSessions, traineeOverviews } from '@/data/mockData';
import type { TrainingSession } from '@/types';
import {
  Calendar,
  Clock,
  Users,
  Plus,
  X,
  Monitor,
  Wrench,
  BookOpen,
  CheckCircle,
  CalendarClock,
  Play,
  Pause,
  RotateCcw,
  Square,
  RefreshCw,
} from 'lucide-react';

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

const sessionTypeIcons: Record<string, React.ReactNode> = {
  classroom: <BookOpen className="w-4 h-4" />,
  simulation: <Monitor className="w-4 h-4" />,
  practical: <Wrench className="w-4 h-4" />,
};

const sessionTypeColors: Record<string, string> = {
  classroom: 'bg-af-blue/10 text-af-blue border-af-blue/20',
  simulation: 'bg-af-orange/10 text-af-orange border-af-orange/20',
  practical: 'bg-af-green/10 text-af-green border-af-green/20',
};

interface SessionFormData {
  title: string;
  type: 'classroom' | 'simulation' | 'practical';
  date: string;
  duration: string;
  participants: string[];
}

export default function InstructorSessionsPage() {
  const [sessions, setSessions] = useState<TrainingSession[]>(trainingSessions);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [timers, setTimers] = useState<Record<string, number>>({});
  const [paused, setPaused] = useState<Record<string, boolean>>({});
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [form, setForm] = useState<SessionFormData>({
    title: '',
    type: 'classroom',
    date: '',
    duration: '2 hours',
    participants: [],
  });

  // Timer tick for in-progress sessions
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTimers((prev) => {
        const next = { ...prev };
        sessions.forEach((s) => {
          if (s.status === 'in-progress' && !paused[s.id]) {
            next[s.id] = (next[s.id] || 0) + 1;
          }
        });
        return next;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [sessions, paused]);

  const formatElapsed = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return h > 0
      ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleStart = (id: string) => {
    setSessions((prev) => prev.map((s) => s.id === id ? { ...s, status: 'in-progress' as any } : s));
    setTimers((prev) => ({ ...prev, [id]: 0 }));
    setPaused((prev) => ({ ...prev, [id]: false }));
  };

  const handlePause = (id: string) => {
    setPaused((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleReset = (id: string) => {
    setSessions((prev) => prev.map((s) => s.id === id ? { ...s, status: 'scheduled' as any } : s));
    setTimers((prev) => { const n = { ...prev }; delete n[id]; return n; });
    setPaused((prev) => { const n = { ...prev }; delete n[id]; return n; });
  };

  const handleComplete = (id: string) => {
    setSessions((prev) => prev.map((s) => s.id === id ? { ...s, status: 'completed' as any } : s));
    setPaused((prev) => ({ ...prev, [id]: true }));
  };

  const handleReplay = (id: string) => {
    setSessions((prev) => prev.map((s) => s.id === id ? { ...s, status: 'scheduled' as any } : s));
    setTimers((prev) => { const n = { ...prev }; delete n[id]; return n; });
    setPaused((prev) => { const n = { ...prev }; delete n[id]; return n; });
  };

  const filtered = sessions.filter(
    (s) => filterStatus === 'all' || s.status === filterStatus
  );

  const scheduled = sessions.filter((s) => s.status === 'scheduled').length;
  const inProgress = sessions.filter((s) => s.status === 'in-progress').length;
  const completed = sessions.filter((s) => s.status === 'completed').length;

  const handleSubmit = () => {
    if (!form.title || !form.date) return;
    const newSession: TrainingSession = {
      id: `ts-${Date.now()}`,
      title: form.title,
      instructorId: '2',
      date: new Date(form.date).toISOString(),
      duration: form.duration,
      participants: form.participants,
      type: form.type,
      status: 'scheduled',
    };
    setSessions([newSession, ...sessions]);
    setShowModal(false);
    setForm({ title: '', type: 'classroom', date: '', duration: '2 hours', participants: [] });
  };

  const toggleParticipant = (id: string) => {
    setForm((f) => ({
      ...f,
      participants: f.participants.includes(id)
        ? f.participants.filter((p) => p !== id)
        : [...f.participants, id],
    }));
  };

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Training Sessions"
        subtitle="Schedule and manage classroom, simulation, and practical training sessions"
        icon={Calendar}
        actions={
          <Button
            className="bg-af-orange text-white hover:bg-af-orange/90 shadow-sm"
            onClick={() => setShowModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Schedule Session
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-af-orange/10">
                <Calendar className="w-5 h-5 text-af-orange" />
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Total Sessions</p>
                <p className="text-2xl font-bold text-slate-900">{sessions.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-af-blue/10">
                <CalendarClock className="w-5 h-5 text-af-blue" />
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Scheduled</p>
                <p className="text-2xl font-bold text-slate-900">{scheduled}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-af-green/10">
                <CheckCircle className="w-5 h-5 text-af-green" />
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Completed</p>
                <p className="text-2xl font-bold text-slate-900">{completed}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {(['all', 'scheduled', 'in-progress', 'completed'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium border capitalize transition-colors',
              filterStatus === s
                ? 'bg-af-orange/10 border-af-orange/50 text-af-orange'
                : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Session List */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((session) => (
          <Card
            key={session.id}
            className="bg-white border-slate-200 shadow-sm hover:border-af-orange/40 transition-colors"
          >
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-sm font-bold text-slate-900">{session.title}</CardTitle>
                <StatusBadge status={session.status} size="sm" showDot={false} />
              </div>
              <div
                className={cn(
                  'inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium border w-fit mt-1',
                  sessionTypeColors[session.type]
                )}
              >
                {sessionTypeIcons[session.type]}
                <span className="capitalize">{session.type}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Calendar className="w-3.5 h-3.5" />
                <span>
                  {new Date(session.date).toLocaleDateString('en-IN', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock className="w-3.5 h-3.5" />
                <span>{session.duration}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Users className="w-3.5 h-3.5" />
                <span>{session.participants.length} trainee{session.participants.length !== 1 ? 's' : ''}</span>
              </div>

              {/* Session Controls */}
              <div className="flex items-center gap-2 pt-3 mt-3 border-t border-slate-100">
                {session.status === 'scheduled' && (
                  <Button size="sm" className="flex-1 bg-af-green text-white hover:bg-af-green/90 h-8 text-xs" onClick={() => handleStart(session.id)}>
                    <Play className="w-3.5 h-3.5 mr-1" /> Start
                  </Button>
                )}
                {session.status === 'in-progress' && (
                  <>
                    <span className="text-xs font-mono font-bold text-af-blue bg-af-blue/10 px-2 py-1 rounded">
                      {formatElapsed(timers[session.id] || 0)}
                    </span>
                    <Button size="sm" variant="outline" className={cn('h-8 w-8 p-0', paused[session.id] ? 'border-af-green text-af-green' : 'border-af-yellow text-af-yellow')} onClick={() => handlePause(session.id)}>
                      {paused[session.id] ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    </Button>
                    <Button size="sm" variant="outline" className="h-8 w-8 p-0 border-red-300 text-red-500 hover:bg-red-50" onClick={() => handleReset(session.id)}>
                      <RotateCcw className="w-3.5 h-3.5" />
                    </Button>
                    <Button size="sm" className="flex-1 bg-af-blue text-white hover:bg-af-blue/90 h-8 text-xs" onClick={() => handleComplete(session.id)}>
                      <Square className="w-3.5 h-3.5 mr-1" /> Complete
                    </Button>
                  </>
                )}
                {session.status === 'completed' && (
                  <>
                    {timers[session.id] != null && (
                      <span className="text-xs font-mono text-slate-400">{formatElapsed(timers[session.id])}</span>
                    )}
                    <Button size="sm" variant="outline" className="flex-1 border-af-blue text-af-blue hover:bg-af-blue/10 h-8 text-xs" onClick={() => handleReplay(session.id)}>
                      <RefreshCw className="w-3.5 h-3.5 mr-1" /> Replay
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 text-slate-400 text-sm">
            No sessions found.
          </div>
        )}
      </div>

      {/* Schedule Session Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <Card className="relative z-10 w-full max-w-md bg-white border-slate-200 shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg text-slate-900">Schedule New Session</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setShowModal(false)}>
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500 uppercase">Session Title</label>
                <input
                  type="text"
                  placeholder="e.g. Avionics Systems Review"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-af-orange/30"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500 uppercase">Type</label>
                <div className="flex gap-2">
                  {(['classroom', 'simulation', 'practical'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setForm({ ...form, type })}
                      className={cn(
                        'flex-1 py-2 rounded-lg text-xs font-medium border capitalize transition-colors',
                        form.type === type
                          ? sessionTypeColors[type]
                          : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                      )}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-500 uppercase">Date & Time</label>
                  <input
                    type="datetime-local"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-af-orange/30"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-500 uppercase">Duration</label>
                  <select
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-af-orange/30"
                  >
                    {['1 hour', '2 hours', '3 hours', '4 hours', '6 hours'].map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500 uppercase">Participants</label>
                <div className="space-y-2">
                  {traineeOverviews.map((t) => (
                    <label
                      key={t.id}
                      className={cn(
                        'flex items-center gap-3 p-2 rounded-lg border cursor-pointer transition-colors',
                        form.participants.includes(t.id)
                          ? 'bg-af-orange/5 border-af-orange/30'
                          : 'bg-slate-50 border-slate-100 hover:border-slate-200'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={form.participants.includes(t.id)}
                        onChange={() => toggleParticipant(t.id)}
                        className="accent-af-orange"
                      />
                      <img src={t.avatar} alt={t.name} className="w-7 h-7 rounded-full bg-slate-200" />
                      <div>
                        <p className="text-xs font-medium text-slate-900">{t.name}</p>
                        <p className="text-[10px] text-slate-400">{t.rank}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  className="flex-1 border-slate-200"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-af-orange text-white hover:bg-af-orange/90"
                  onClick={handleSubmit}
                  disabled={!form.title || !form.date}
                >
                  Schedule
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
