import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Textarea } from '@/components/ui/textarea';
import { traineeAssignments } from '@/data/mockData';
import { cn } from '@/lib/utils';
import type { TraineeAssignment, TrainingVideo } from '@/types';
import {
  ClipboardList,
  Video,
  Play,
  CheckCircle2,
  Circle,
  Clock,
  Calendar,
  User,
  FileText,
  StickyNote,
  Save,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Target,
  X,
  Download,
} from 'lucide-react';

export default function TraineeAssignmentsPage() {
  const [assignments] = useState<TraineeAssignment[]>(traineeAssignments);
  const [expandedAssignment, setExpandedAssignment] = useState<string | null>(
    assignments[0]?.id || null
  );
  const [activeVideo, setActiveVideo] = useState<TrainingVideo | null>(null);
  const [completedVideos, setCompletedVideos] = useState<Set<string>>(
    new Set(assignments[0]?.completedVideos || [])
  );
  const [notes, setNotes] = useState<Record<string, string>>(
    Object.fromEntries(assignments.map((a) => [a.id, a.notes || '']))
  );
  const [savedNote, setSavedNote] = useState<string | null>(null);

  const toggleComplete = (videoId: string) => {
    setCompletedVideos((prev) => {
      const next = new Set(prev);
      if (next.has(videoId)) next.delete(videoId);
      else next.add(videoId);
      return next;
    });
  };

  const saveNotes = (assignmentId: string) => {
    setSavedNote(assignmentId);
    setTimeout(() => setSavedNote(null), 2000);
  };

  const getProgress = (assignment: TraineeAssignment) => {
    const total = assignment.videos.length;
    if (total === 0) return 0;
    const completed = assignment.videos.filter((v) => completedVideos.has(v.id)).length;
    return Math.round((completed / total) * 100);
  };

  const getDueStatus = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const daysLeft = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysLeft < 0) return { label: 'Overdue', color: 'text-iaf-alert', bg: 'bg-iaf-alert/10 border-iaf-alert/30' };
    if (daysLeft <= 3) return { label: `${daysLeft}d left`, color: 'text-iaf-warning', bg: 'bg-iaf-warning/10 border-iaf-warning/30' };
    return { label: `${daysLeft}d left`, color: 'text-iaf-success', bg: 'bg-iaf-success/10 border-iaf-success/30' };
  };

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="My Assignments"
        subtitle="View assigned training materials, watch videos, and track your progress"
        icon={ClipboardList}
      />

      {/* ── Video Player Modal ────────────────────────────────────── */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
          <div className="w-full max-w-4xl mx-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-medium text-iaf-sky">{activeVideo.title}</h3>
              <button
                onClick={() => setActiveVideo(null)}
                className="text-iaf-sky/60 hover:text-iaf-sky transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="relative w-full aspect-video bg-iaf-navy rounded-lg overflow-hidden">
              <iframe
                src={activeVideo.url}
                title={activeVideo.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-sm text-iaf-sky/50">{activeVideo.description}</p>
              <Button
                onClick={() => {
                  toggleComplete(activeVideo.id);
                  setActiveVideo(null);
                }}
                className={cn(
                  'gap-2 shrink-0 ml-4',
                  completedVideos.has(activeVideo.id)
                    ? 'bg-iaf-navy-light text-iaf-sky'
                    : 'bg-iaf-success hover:bg-iaf-success/80 text-white'
                )}
              >
                <CheckCircle2 className="w-4 h-4" />
                {completedVideos.has(activeVideo.id) ? 'Mark Incomplete' : 'Mark as Completed'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Stats Bar ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="bg-iaf-navy/60 border-iaf-navy-light/30 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-iaf-gold/20 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-iaf-gold" />
            </div>
            <div>
              <p className="text-2xl font-bold text-iaf-sky">{assignments.length}</p>
              <p className="text-xs text-iaf-sky/50">Active Assignments</p>
            </div>
          </div>
        </Card>
        <Card className="bg-iaf-navy/60 border-iaf-navy-light/30 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-iaf-cyan/20 flex items-center justify-center">
              <Video className="w-5 h-5 text-iaf-cyan" />
            </div>
            <div>
              <p className="text-2xl font-bold text-iaf-sky">
                {assignments.reduce((sum, a) => sum + a.videos.length, 0)}
              </p>
              <p className="text-xs text-iaf-sky/50">Total Videos</p>
            </div>
          </div>
        </Card>
        <Card className="bg-iaf-navy/60 border-iaf-navy-light/30 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-iaf-success/20 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-iaf-success" />
            </div>
            <div>
              <p className="text-2xl font-bold text-iaf-sky">{completedVideos.size}</p>
              <p className="text-xs text-iaf-sky/50">Videos Completed</p>
            </div>
          </div>
        </Card>
        <Card className="bg-iaf-navy/60 border-iaf-navy-light/30 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-iaf-warning/20 flex items-center justify-center">
              <Target className="w-5 h-5 text-iaf-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold text-iaf-sky">
                {assignments.length > 0 ? getProgress(assignments[0]) : 0}%
              </p>
              <p className="text-xs text-iaf-sky/50">Overall Progress</p>
            </div>
          </div>
        </Card>
      </div>

      {/* ── Assignment Cards ──────────────────────────────────────── */}
      {assignments.length === 0 ? (
        <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
          <CardContent className="py-16 text-center">
            <ClipboardList className="w-12 h-12 text-iaf-sky/30 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-iaf-sky">No Assignments Yet</h3>
            <p className="text-sm text-iaf-sky/40 mt-2">
              Your instructor will assign training materials here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {assignments.map((assignment) => {
            const isExpanded = expandedAssignment === assignment.id;
            const progress = getProgress(assignment);
            const dueStatus = getDueStatus(assignment.dueDate);

            return (
              <Card
                key={assignment.id}
                className="bg-iaf-navy/60 border-iaf-navy-light/30 overflow-hidden"
              >
                {/* Assignment Header */}
                <div
                  className="flex items-center gap-4 p-4 cursor-pointer hover:bg-iaf-navy-light/20 transition-colors"
                  onClick={() => setExpandedAssignment(isExpanded ? null : assignment.id)}
                >
                  <div className="w-12 h-12 rounded-lg bg-iaf-gold/20 flex items-center justify-center shrink-0">
                    <BookOpen className="w-6 h-6 text-iaf-gold" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-base font-semibold text-iaf-sky truncate">
                        {assignment.title}
                      </h3>
                      <Badge
                        variant="outline"
                        className={cn('text-[10px] shrink-0 border', dueStatus.bg, dueStatus.color)}
                      >
                        <Clock className="w-3 h-3 mr-1" />
                        {dueStatus.label}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-iaf-sky/40">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {assignment.instructorName}
                      </span>
                      <span className="flex items-center gap-1">
                        <Video className="w-3 h-3" />
                        {assignment.videos.length} videos
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Due {new Date(assignment.dueDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="mt-2">
                      <ProgressBar value={progress} size="sm" showLabel />
                    </div>
                  </div>
                  <div className="shrink-0">
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-iaf-sky/40" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-iaf-sky/40" />
                    )}
                  </div>
                </div>

                {/* Expanded Content */}
                {isExpanded && (
                  <div className="border-t border-iaf-navy-light/30">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
                      {/* Video List */}
                      <div className="lg:col-span-2 p-4 border-r border-iaf-navy-light/30">
                        <h4 className="text-sm font-medium text-iaf-sky mb-3 flex items-center gap-2">
                          <Video className="w-4 h-4 text-iaf-cyan" />
                          Assigned Videos
                        </h4>
                        <div className="space-y-3">
                          {assignment.videos.map((video, idx) => {
                            const isCompleted = completedVideos.has(video.id);
                            return (
                              <div
                                key={video.id}
                                className={cn(
                                  'flex items-center gap-4 p-3 rounded-lg transition-all',
                                  isCompleted
                                    ? 'bg-iaf-success/5 border border-iaf-success/20'
                                    : 'bg-iaf-navy-light/20 border border-iaf-navy-light/30 hover:bg-iaf-navy-light/40'
                                )}
                              >
                                {/* Completion Toggle */}
                                <button
                                  onClick={() => toggleComplete(video.id)}
                                  className="shrink-0"
                                >
                                  {isCompleted ? (
                                    <CheckCircle2 className="w-6 h-6 text-iaf-success" />
                                  ) : (
                                    <Circle className="w-6 h-6 text-iaf-navy-light" />
                                  )}
                                </button>

                                {/* Video Thumbnail */}
                                <div className="relative shrink-0 cursor-pointer" onClick={() => setActiveVideo(video)}>
                                  <img
                                    src={video.thumbnail}
                                    alt={video.title}
                                    className="w-28 h-16 object-cover rounded-md"
                                  />
                                  <div className="absolute inset-0 bg-black/30 rounded-md flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                    <Play className="w-8 h-8 text-white" />
                                  </div>
                                  <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/70 rounded text-[10px] text-white">
                                    {video.duration}
                                  </div>
                                </div>

                                {/* Video Info */}
                                <div className="flex-1 min-w-0">
                                  <h5
                                    className={cn(
                                      'text-sm font-medium leading-tight',
                                      isCompleted ? 'text-iaf-sky/50 line-through' : 'text-iaf-sky'
                                    )}
                                  >
                                    {idx + 1}. {video.title}
                                  </h5>
                                  <p className="text-xs text-iaf-sky/40 mt-1 line-clamp-1">
                                    {video.description}
                                  </p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <Badge
                                      variant="outline"
                                      className={cn(
                                        'text-[10px]',
                                        video.difficulty === 'advanced'
                                          ? 'border-iaf-alert/40 text-iaf-alert'
                                          : video.difficulty === 'intermediate'
                                            ? 'border-iaf-warning/40 text-iaf-warning'
                                            : 'border-iaf-success/40 text-iaf-success'
                                      )}
                                    >
                                      {video.difficulty}
                                    </Badge>
                                    <span className="text-[10px] text-iaf-sky/30">{video.source}</span>
                                  </div>
                                </div>

                                {/* Watch Button */}
                                <Button
                                  size="sm"
                                  onClick={() => setActiveVideo(video)}
                                  className={cn(
                                    'gap-1 shrink-0',
                                    isCompleted
                                      ? 'bg-iaf-navy-light text-iaf-sky hover:bg-iaf-navy-light/80'
                                      : 'bg-iaf-gold hover:bg-iaf-gold-light text-iaf-navy-dark'
                                  )}
                                >
                                  <Play className="w-3 h-3" />
                                  {isCompleted ? 'Rewatch' : 'Watch'}
                                </Button>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Right Sidebar */}
                      <div className="p-4 space-y-4">
                        {/* Topics */}
                        <div>
                          <h4 className="text-sm font-medium text-iaf-sky mb-2 flex items-center gap-2">
                            <Brain className="w-4 h-4 text-iaf-gold" />
                            Topics Covered
                          </h4>
                          <div className="space-y-2">
                            {assignment.topics.map((topic) => (
                              <div
                                key={topic.id}
                                className="p-2 rounded-lg bg-iaf-navy-light/20 border border-iaf-navy-light/30"
                              >
                                <p className="text-xs font-medium text-iaf-sky">{topic.name}</p>
                                <p className="text-[10px] text-iaf-sky/40 mt-0.5">
                                  {topic.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Source Document */}
                        <div>
                          <h4 className="text-sm font-medium text-iaf-sky mb-2 flex items-center gap-2">
                            <FileText className="w-4 h-4 text-iaf-cyan" />
                            Source Document
                          </h4>
                          <div className="flex items-center gap-2 p-2 rounded-lg bg-iaf-navy-light/20 border border-iaf-navy-light/30">
                            <FileText className="w-4 h-4 text-iaf-sky/40 shrink-0" />
                            <span className="text-xs text-iaf-sky/60 truncate">
                              {assignment.sourceDocument}
                            </span>
                            <Download className="w-3 h-3 text-iaf-cyan shrink-0 cursor-pointer" />
                          </div>
                        </div>

                        {/* Notes */}
                        <div>
                          <h4 className="text-sm font-medium text-iaf-sky mb-2 flex items-center gap-2">
                            <StickyNote className="w-4 h-4 text-iaf-warning" />
                            My Notes
                          </h4>
                          <Textarea
                            value={notes[assignment.id] || ''}
                            onChange={(e) =>
                              setNotes((prev) => ({ ...prev, [assignment.id]: e.target.value }))
                            }
                            placeholder="Add your study notes here..."
                            className="bg-iaf-navy-light/30 border-iaf-navy-light/50 text-iaf-sky placeholder:text-iaf-sky/30 text-sm min-h-[100px]"
                          />
                          <Button
                            size="sm"
                            onClick={() => saveNotes(assignment.id)}
                            className="mt-2 w-full bg-iaf-navy-light hover:bg-iaf-navy-light/80 text-iaf-sky gap-2"
                          >
                            {savedNote === assignment.id ? (
                              <>
                                <CheckCircle2 className="w-3 h-3 text-iaf-success" />
                                Saved!
                              </>
                            ) : (
                              <>
                                <Save className="w-3 h-3" />
                                Save Notes
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Re-export Brain icon used in the component
function Brain(props: React.SVGProps<SVGSVGElement> & { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
      <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
      <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" />
      <path d="M17.599 6.5a3 3 0 0 0 .399-1.375" />
      <path d="M6.003 5.125A3 3 0 0 0 6.401 6.5" />
      <path d="M3.477 10.896a4 4 0 0 1 .585-.396" />
      <path d="M19.938 10.5a4 4 0 0 1 .585.396" />
      <path d="M6 18a4 4 0 0 1-1.967-.516" />
      <path d="M19.967 17.484A4 4 0 0 1 18 18" />
    </svg>
  );
}
