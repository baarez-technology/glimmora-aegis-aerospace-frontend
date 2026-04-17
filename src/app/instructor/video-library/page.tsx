import { useState, useEffect, useRef } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  listInstructorVideos,
  uploadInstructorVideo,
  assignVideoToTrainees,
  unassignTrainee,
  deleteInstructorVideo,
} from '@/lib/instructorVideos';
import { apiFetch } from '@/lib/api';
import type { InstructorVideo } from '@/types';
import { cn } from '@/lib/utils';
import {
  Library,
  Upload,
  Loader2,
  Trash2,
  Users,
  Check,
  X,
  Play,
  Tag,
  UserCheck,
  UserMinus,
  AlertCircle,
  Search,
} from 'lucide-react';

interface TraineeSummary {
  id: string;
  name: string;
  rank?: string;
  avatar?: string;
}

// ── Upload Modal ────────────────────────────────────────────────────────────
function UploadModal({ onClose, onUploaded }: { onClose: () => void; onUploaded: (v: InstructorVideo) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Jet Engine Systems');
  const [difficulty, setDifficulty] = useState('intermediate');
  const [isPublic, setIsPublic] = useState(true);
  const [tags, setTags] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const categories = [
    'Jet Engine Systems', 
    'Hydraulics', 
    'Electrical Systems', 
    'Avionics', 
    'Flight Control', 
    'Weapons Systems', 
    'Landing Gear', 
    'Fuel Systems',
    'General'
  ];

  const handleSubmit = async () => {
    if (!file || !title.trim()) { setError('Title and video file are required.'); return; }
    setUploading(true);
    setError('');
    try {
      const video = await uploadInstructorVideo(file, { 
        title, 
        description, 
        category, 
        difficulty,
        isPublic,
        tags 
      });
      onUploaded(video);
    } catch (err: any) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Upload Video to Library</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            <AlertCircle className="w-4 h-4 shrink-0" />{error}
          </div>
        )}

        {/* File picker */}
        <div
          onClick={() => fileRef.current?.click()}
          className={cn(
            'border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all',
            file ? 'border-af-green/50 bg-af-green/5' : 'border-slate-200 hover:border-af-blue/40 hover:bg-slate-50'
          )}
        >
          <input ref={fileRef} type="file" accept="video/mp4,video/webm" className="hidden"
            onChange={e => setFile(e.target.files?.[0] ?? null)} />
          {file ? (
            <p className="text-sm font-bold text-af-green">{file.name} ({(file.size / 1024 / 1024).toFixed(1)} MB)</p>
          ) : (
            <>
              <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm text-slate-500">Click to select MP4 or WebM (max 50 MB)</p>
            </>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1 block">Title *</label>
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. AL-31FP Engine Startup" className="border-slate-200" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1 block">Description</label>
            <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="Brief description..." className="border-slate-200" />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Category</label>
              <select 
                value={category} 
                onChange={e => setCategory(e.target.value)}
                className="w-full h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-af-blue/20 transition-all"
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">Difficulty</label>
              <select 
                value={difficulty} 
                onChange={e => setDifficulty(e.target.value)}
                className="w-full h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-af-blue/20 transition-all capitalize"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div>
              <p className="text-sm font-bold text-slate-900">Make Public</p>
              <p className="text-[10px] text-slate-500">When enabled, this video appears in the trainee catalog for everyone.</p>
            </div>
            <button 
              onClick={() => setIsPublic(!isPublic)}
              className={cn(
                "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none",
                isPublic ? "bg-af-blue" : "bg-slate-300"
              )}
            >
              <span className={cn(
                "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                isPublic ? "translate-x-6" : "translate-x-1"
              )} />
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1 block">Tags (comma-separated)</label>
            <Input value={tags} onChange={e => setTags(e.target.value)} placeholder="engine, startup, safety" className="border-slate-200" />
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <Button variant="outline" onClick={onClose} className="flex-1 border-slate-200">Cancel</Button>
          <Button onClick={handleSubmit} disabled={uploading} className="flex-1 bg-af-blue hover:bg-af-navy text-white">
            {uploading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Uploading…</> : <><Upload className="w-4 h-4 mr-2" />Upload</>}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Assign Modal ────────────────────────────────────────────────────────────
function AssignModal({
  video,
  trainees,
  onClose,
  onAssigned,
}: {
  video: InstructorVideo;
  trainees: TraineeSummary[];
  onClose: () => void;
  onAssigned: (updated: InstructorVideo) => void;
}) {
  const alreadyAssigned = new Set(video.assignedTo.map(a => a.traineeId));
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [assigning, setAssigning] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');

  const toggle = (id: string) => setSelected(prev => {
    const s = new Set(prev);
    s.has(id) ? s.delete(id) : s.add(id);
    return s;
  });

  const handleAssign = async () => {
    if (selected.size === 0) return;
    setAssigning(true);
    try {
      const result = await assignVideoToTrainees(video.id, [...selected]);
      onAssigned(result.video);
    } catch (err: any) {
      setError(err.message || 'Assignment failed');
    } finally {
      setAssigning(false);
    }
  };

  const handleUnassign = async (traineeId: string) => {
    try {
      const result = await unassignTrainee(video.id, traineeId);
      onAssigned(result.video);
    } catch { /* silent */ }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4 max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between shrink-0">
          <h2 className="text-lg font-bold text-slate-900">Assign: <span className="text-af-blue">{video.title}</span></h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
        </div>

        {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg border border-red-200">{error}</p>}

        {/* Currently assigned */}
        {video.assignedTo.length > 0 && (
          <div className="shrink-0">
            <p className="text-xs font-semibold text-slate-500 mb-2">Currently Assigned</p>
            <div className="flex flex-wrap gap-2">
              {video.assignedTo.map(a => (
                <div key={a.traineeId} className="flex items-center gap-1.5 px-2 py-1 bg-af-green/10 border border-af-green/30 rounded-full text-xs font-medium text-af-green">
                  <UserCheck className="w-3 h-3" />
                  {a.traineeName || a.traineeId}
                  <button onClick={() => handleUnassign(a.traineeId)} className="hover:text-red-500 transition-colors">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search Box */}
        <div className="relative shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search trainees by name or rank..."
            className="pl-9 bg-slate-50 border-slate-200 text-sm focus:bg-white"
          />
        </div>

        {/* Trainee list */}
        <div className="flex-1 overflow-y-auto space-y-2 min-h-0 pt-1">
          <p className="text-xs font-semibold text-slate-500 mb-1">Select trainees to assign</p>
          {trainees
            .filter(t => !alreadyAssigned.has(t.id))
            .filter(t => {
              if (!searchQuery.trim()) return true;
              const q = searchQuery.toLowerCase();
              return t.name.toLowerCase().includes(q) || (t.rank && t.rank.toLowerCase().includes(q));
            })
            .map(t => {
            const isSelected = selected.has(t.id);
            return (
              <div
                key={t.id}
                onClick={() => toggle(t.id)}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-xl cursor-pointer border transition-all',
                  isSelected
                    ? 'bg-af-blue/5 border-af-blue/30 ring-1 ring-af-blue/20'
                    : 'bg-slate-50 border-slate-100 hover:border-slate-300'
                )}
              >
                <div className={cn(
                  'w-5 h-5 rounded border-2 flex items-center justify-center shrink-0',
                  isSelected ? 'bg-af-blue border-af-blue' : 'bg-white border-slate-300'
                )}>
                  {isSelected && <Check className="w-3 h-3 text-white" />}
                </div>
                {t.avatar && <img src={t.avatar} alt={t.name} className="w-8 h-8 rounded-full object-cover" />}
                <div>
                  <p className="text-sm font-bold text-slate-900">{t.name}</p>
                  {t.rank && <p className="text-xs text-slate-500">{t.rank}</p>}
                </div>
              </div>
            );
          })}
          {(trainees.filter(t => !alreadyAssigned.has(t.id)).length === 0) ? (
            <p className="text-sm text-slate-400 text-center py-6">All trainees are already assigned.</p>
          ) : trainees.filter(t => !alreadyAssigned.has(t.id)).filter(t => {
              if (!searchQuery.trim()) return true;
              const q = searchQuery.toLowerCase();
              return t.name.toLowerCase().includes(q) || (t.rank && t.rank.toLowerCase().includes(q));
            }).length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <Search className="w-8 h-8 text-slate-200 mx-auto" />
              <p className="text-sm text-slate-400">No trainees match "{searchQuery}"</p>
            </div>
          ) : null}
        </div>

        <div className="flex gap-2 pt-2 shrink-0">
          <Button variant="outline" onClick={onClose} className="flex-1 border-slate-200">Close</Button>
          <Button
            onClick={handleAssign}
            disabled={selected.size === 0 || assigning}
            className="flex-1 bg-af-blue hover:bg-af-navy text-white"
          >
            {assigning ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UserCheck className="w-4 h-4 mr-2" />}
            Assign {selected.size > 0 ? `(${selected.size})` : ''}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ───────────────────────────────────────────────────────────────
export default function InstructorVideoLibraryPage() {
  const [videos, setVideos] = useState<InstructorVideo[]>([]);
  const [trainees, setTrainees] = useState<TraineeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [assignTarget, setAssignTarget] = useState<InstructorVideo | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      listInstructorVideos(),
      apiFetch<TraineeSummary[]>('/instructor/trainees'),
    ])
      .then(([vids, trs]) => { setVideos(vids); setTrainees(trs); })
      .finally(() => setLoading(false));
  }, []);

  const handleUploaded = (v: InstructorVideo) => {
    setVideos(prev => [v, ...prev]);
    setShowUpload(false);
  };

  const handleAssigned = (updated: InstructorVideo) => {
    setVideos(prev => prev.map(v => v.id === updated.id ? updated : v));
    setAssignTarget(updated);
  };

  const handleDelete = async (v: InstructorVideo) => {
    if (!confirm(`Delete "${v.title}"? This cannot be undone.`)) return;
    setDeletingId(v.id);
    try {
      await deleteInstructorVideo(v.id);
      setVideos(prev => prev.filter(x => x.id !== v.id));
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-64">
        <Loader2 className="w-6 h-6 text-af-blue animate-spin mr-2" />
        <span className="text-slate-500">Loading library…</span>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="My Video Library"
        subtitle="Videos you've uploaded — assign any of them to trainees at any time"
        icon={Library}
      />

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Videos', value: videos.length, color: 'text-af-blue' },
          { label: 'Trainees Reached', value: new Set(videos.flatMap(v => v.assignedTo.map(a => a.traineeId))).size, color: 'text-af-green' },
          { label: 'Assignments Made', value: videos.reduce((n, v) => n + v.assignedTo.length, 0), color: 'text-af-orange' },
        ].map(s => (
          <Card key={s.label} className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-slate-500 font-medium mt-1">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Upload button */}
      <div className="flex justify-end">
        <Button onClick={() => setShowUpload(true)} className="bg-af-blue hover:bg-af-navy text-white shadow-sm">
          <Upload className="w-4 h-4 mr-2" />
          Upload New Video
        </Button>
      </div>

      {/* Video grid */}
      {videos.length === 0 ? (
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardContent className="py-20 flex flex-col items-center gap-4 text-center">
            <Library className="w-12 h-12 text-slate-300" />
            <div>
              <p className="text-slate-600 font-bold">Your library is empty</p>
              <p className="text-sm text-slate-400 mt-1">Upload your first training video to get started.</p>
            </div>
            <Button onClick={() => setShowUpload(true)} className="bg-af-blue hover:bg-af-navy text-white">
              <Upload className="w-4 h-4 mr-2" />Upload Video
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {videos.map(v => (
            <Card key={v.id} className="bg-white border-slate-200 shadow-sm overflow-hidden group">
              {/* Video thumbnail / preview */}
              <div
                className="relative aspect-video bg-slate-900 cursor-pointer"
                onClick={() => setPreviewUrl(v.videoUrl)}
              >
                <video src={v.videoUrl} className="w-full h-full object-cover opacity-80" preload="metadata" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
                  <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                    <Play className="w-5 h-5 text-af-blue ml-0.5" />
                  </div>
                </div>
              </div>

              <CardContent className="p-4 space-y-3">
                {/* Title + category */}
                <div>
                  <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{v.title}</h3>
                  {v.description && <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{v.description}</p>}
                </div>

                {/* Tags */}
                {v.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    <Tag className="w-3 h-3 text-slate-400 mt-0.5" />
                    {v.tags.map(tag => (
                      <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-af-blue/10 text-af-blue border border-af-blue/20 rounded-full font-medium">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Assigned trainees */}
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {v.assignedTo.length === 0 ? (
                    <span className="text-xs text-slate-400">Not assigned yet</span>
                  ) : (
                    <span className="text-xs font-medium text-af-green">
                      Assigned to {v.assignedTo.length} trainee{v.assignedTo.length !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm"
                    onClick={() => setAssignTarget(v)}
                    className="flex-1 bg-af-blue hover:bg-af-navy text-white text-xs"
                  >
                    <UserCheck className="w-3.5 h-3.5 mr-1.5" />
                    {v.assignedTo.length > 0 ? 'Manage Trainees' : 'Assign'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(v)}
                    disabled={deletingId === v.id}
                    className="border-red-200 text-red-500 hover:bg-red-50"
                  >
                    {deletingId === v.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modals */}
      {showUpload && <UploadModal onClose={() => setShowUpload(false)} onUploaded={handleUploaded} />}
      {assignTarget && (
        <AssignModal
          video={assignTarget}
          trainees={trainees}
          onClose={() => setAssignTarget(null)}
          onAssigned={handleAssigned}
        />
      )}

      {/* Video preview lightbox */}
      {previewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
          onClick={() => setPreviewUrl(null)}
        >
          <div className="relative w-full max-w-4xl px-4" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setPreviewUrl(null)}
              className="absolute -top-10 right-4 text-white/70 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
            <video src={previewUrl} controls autoPlay className="w-full rounded-xl shadow-2xl" />
          </div>
        </div>
      )}
    </div>
  );
}
