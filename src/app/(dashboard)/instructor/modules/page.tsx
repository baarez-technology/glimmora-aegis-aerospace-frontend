'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { listModules, uploadModuleVideo, generateModuleVideo } from '@/lib/modules';
import { getCourses } from '@/lib/courses';
import type { Module, Course } from '@/types';
import { Upload, Sparkles, Video, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';

type UploadState = 'idle' | 'uploading' | 'done' | 'error';

function VideoStatusBadge({ status }: { status?: string }) {
  if (status === 'ready')
    return <Badge className="bg-green-100 text-green-700 border-green-200 gap-1"><CheckCircle2 className="w-3 h-3" />Ready</Badge>;
  if (status === 'processing')
    return <Badge className="bg-blue-100 text-blue-700 border-blue-200 gap-1"><Loader2 className="w-3 h-3 animate-spin" />Generating</Badge>;
  if (status === 'error')
    return <Badge className="bg-red-100 text-red-700 border-red-200 gap-1"><AlertTriangle className="w-3 h-3" />Error</Badge>;
  return <Badge className="bg-slate-100 text-slate-600 border-slate-200">No Video</Badge>;
}

export default function InstructorModuleVideosPage() {
  const [modules, setModules] = useState<Module[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadStates, setUploadStates] = useState<Record<string, UploadState>>({});
  const [generatingIds, setGeneratingIds] = useState<Set<string>>(new Set());
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const refreshModules = useCallback(() => {
    return listModules().then(mods => {
      setModules(mods);
      return mods;
    });
  }, []);

  useEffect(() => {
    Promise.all([listModules(), getCourses()])
      .then(([mods, crses]) => {
        setModules(mods);
        setCourses(crses);
      })
      .finally(() => setLoading(false));
  }, []);

  // Poll every 5s while any module is processing
  useEffect(() => {
    const hasProcessing = modules.some(m => m.videoStatus === 'processing');
    if (!hasProcessing) return;

    const interval = setInterval(() => {
      refreshModules().then(mods => {
        // Clear generatingIds for any module that has left processing
        setGeneratingIds(prev => {
          if (prev.size === 0) return prev;
          const next = new Set(prev);
          mods.forEach(m => {
            if (m.videoStatus !== 'processing') next.delete(m.id);
          });
          return next.size === prev.size ? prev : next;
        });
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [modules, refreshModules]);

  const courseTitle = (courseId: string) =>
    courses.find(c => c.id === courseId)?.title ?? courseId;

  const handleFileSelect = async (mod: Module, file: File) => {
    setUploadStates(p => ({ ...p, [mod.id]: 'uploading' }));
    try {
      const result = await uploadModuleVideo(mod.id, file);
      setModules(prev => prev.map(m => (m.id === mod.id ? result.module : m)));
      setUploadStates(p => ({ ...p, [mod.id]: 'done' }));
    } catch {
      setUploadStates(p => ({ ...p, [mod.id]: 'error' }));
    }
  };

  const handleGenerate = async (mod: Module) => {
    setGeneratingIds(prev => new Set(prev).add(mod.id));
    try {
      await generateModuleVideo(mod.id);
      setModules(prev => prev.map(m => (m.id === mod.id ? { ...m, videoStatus: 'processing' as const } : m)));
      // generatingIds cleared by polling once status leaves 'processing'
    } catch {
      setGeneratingIds(prev => { const s = new Set(prev); s.delete(mod.id); return s; });
      setModules(prev => prev.map(m => (m.id === mod.id ? { ...m, videoStatus: 'error' as const } : m)));
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-64">
        <Loader2 className="w-6 h-6 text-af-blue animate-spin mr-2" />
        <span className="text-slate-500">Loading modules...</span>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Module Video Management"
        subtitle="Upload or AI-generate training videos for each module"
        icon={Video}
      />

      <div className="space-y-3">
        {modules.length === 0 && (
          <p className="text-slate-500 text-sm text-center py-10">No modules found.</p>
        )}
        {modules.map(mod => (
          <Card key={mod.id} className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-400 font-medium mb-0.5">{courseTitle(mod.courseId)}</p>
                  <h3 className="text-sm font-bold text-slate-900 truncate">{mod.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{mod.description}</p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <VideoStatusBadge status={mod.videoStatus} />

                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    className="hidden"
                    ref={el => { fileInputRefs.current[mod.id] = el; }}
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) handleFileSelect(mod, file);
                      e.target.value = '';
                    }}
                  />

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={uploadStates[mod.id] === 'uploading'}
                    onClick={() => fileInputRefs.current[mod.id]?.click()}
                    className="border-slate-200 text-slate-700 hover:bg-slate-50"
                  >
                    {uploadStates[mod.id] === 'uploading' ? (
                      <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4 mr-1.5" />
                    )}
                    {uploadStates[mod.id] === 'uploading' ? 'Uploading…' : 'Upload'}
                  </Button>

                  <Button
                    size="sm"
                    disabled={mod.videoStatus === 'processing' || generatingIds.has(mod.id)}
                    onClick={() => handleGenerate(mod)}
                    className="bg-af-blue hover:bg-af-navy text-white shadow-sm"
                  >
                    {mod.videoStatus === 'processing' || generatingIds.has(mod.id) ? (
                      <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4 mr-1.5" />
                    )}
                    {mod.videoStatus === 'processing' || generatingIds.has(mod.id) ? 'Generating…' : 'AI Generate'}
                  </Button>
                </div>
              </div>

              {mod.videoStatus === 'ready' && mod.videoUrl && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <a
                    href={mod.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-af-blue hover:underline font-medium"
                  >
                    Preview video on Cloudinary ↗
                  </a>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
