import { useState, useRef, useCallback } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { trainingVideos, traineeOverviews } from '@/data/mockData';
import { cn } from '@/lib/utils';
import type { ExtractedTopic, TrainingVideo } from '@/types';
import {
  Upload,
  FileText,
  Sparkles,
  Video,
  Check,
  ChevronRight,
  ChevronLeft,
  Users,
  Send,
  Loader2,
  X,
  Brain,
  CheckCircle2,
  AlertCircle,
  FileUp,
  Search,
} from 'lucide-react';

// Groq config (reuse from AI assistant)
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY as string;
const GROQ_MODEL = 'llama-3.1-8b-instant';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

type Step = 'upload' | 'extracting' | 'topics' | 'videos' | 'assign' | 'done';

const STEPS: { key: Step; label: string; icon: React.ElementType }[] = [
  { key: 'upload', label: 'Upload Document', icon: Upload },
  { key: 'topics', label: 'AI Topic Extraction', icon: Brain },
  { key: 'videos', label: 'Select Videos', icon: Video },
  { key: 'assign', label: 'Assign Trainees', icon: Users },
  { key: 'done', label: 'Complete', icon: CheckCircle2 },
];

function getStepIndex(step: Step): number {
  if (step === 'extracting') return 1;
  return STEPS.findIndex((s) => s.key === step);
}

export default function ContentUploadPage() {
  const [currentStep, setCurrentStep] = useState<Step>('upload');
  const [fileName, setFileName] = useState('');
  const [fileContent, setFileContent] = useState('');
  const [extractedTopics, setExtractedTopics] = useState<ExtractedTopic[]>([]);
  const [suggestedVideos, setSuggestedVideos] = useState<TrainingVideo[]>([]);
  const [selectedVideos, setSelectedVideos] = useState<Set<string>>(new Set());
  const [selectedTrainees, setSelectedTrainees] = useState<Set<string>>(new Set());
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── File Upload Handler ──────────────────────────────────────────────
  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ];
    const ext = file.name.split('.').pop()?.toLowerCase();

    if (!validTypes.includes(file.type) && !['pdf', 'docx', 'txt'].includes(ext || '')) {
      setError('Please upload a PDF, DOCX, or TXT file.');
      return;
    }

    setError(null);
    setFileName(file.name);

    // Read file as text (for txt/docx text extraction, PDF will use placeholder)
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      // For real PDFs/DOCX, you'd use a proper parser. Here we use the raw text or a description.
      const content = text && text.length > 100
        ? text.substring(0, 3000)
        : `Document: ${file.name} (${(file.size / 1024).toFixed(1)} KB). This is a training document about IAF aircraft systems and procedures.`;
      setFileContent(content);
    };

    if (file.type === 'text/plain' || ext === 'txt') {
      reader.readAsText(file);
    } else {
      // For PDF/DOCX, we'll send the filename + metadata to AI for topic inference
      setFileContent(
        `Training document: "${file.name}" (${(file.size / 1024).toFixed(1)} KB, type: ${ext?.toUpperCase()}). ` +
        `This is an Indian Air Force training document. Analyze the filename and infer what technical topics it likely covers about military aircraft systems, procedures, and maintenance.`
      );
    }
  }, []);

  // ── AI Topic Extraction ──────────────────────────────────────────────
  const extractTopics = async () => {
    if (!fileContent) return;

    setCurrentStep('extracting');

    setError(null);

    try {
      const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: [
            {
              role: 'system',
              content: `You are an AI that extracts training topics from Indian Air Force (IAF) technical documents.
Given a document or document description, extract 3-6 specific training topics.

IMPORTANT: Respond ONLY with valid JSON. No markdown, no explanation.

JSON format:
[
  {
    "id": "t1",
    "name": "Topic Name",
    "description": "Brief description of the topic",
    "keywords": ["keyword1", "keyword2", "keyword3", "keyword4"],
    "confidence": 0.95
  }
]

Topics should relate to: engine systems, hydraulics, avionics, radar, flight controls, weapons, fuel systems, electrical systems, landing gear, emergency procedures, pre-flight checks, navigation, cockpit instruments, maintenance procedures, or safety protocols.
Keywords should be specific technical terms that can match training video tags.`,
            },
            {
              role: 'user',
              content: `Extract training topics from this document:\n\n${fileContent}`,
            },
          ],
          temperature: 0.3,
          max_tokens: 1024,
        }),
      });

      if (!response.ok) {
        throw new Error(`AI extraction failed (${response.status})`);
      }

      const data = await response.json();
      const aiResponse = data.choices?.[0]?.message?.content ?? '';

      // Parse JSON from response (handle potential markdown wrapping)
      const jsonStr = aiResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const topics: ExtractedTopic[] = JSON.parse(jsonStr);

      setExtractedTopics(topics);

      // Match videos based on extracted keywords
      const allKeywords = topics.flatMap((t) => t.keywords.map((k) => k.toLowerCase()));
      const scored = trainingVideos.map((video) => {
        const matchScore = video.tags.reduce((score, tag) => {
          const tagLower = tag.toLowerCase();
          const matches = allKeywords.filter(
            (kw) => tagLower.includes(kw) || kw.includes(tagLower)
          ).length;
          return score + matches;
        }, 0);
        // Also check title and category
        const titleMatches = allKeywords.filter(
          (kw) => video.title.toLowerCase().includes(kw) || video.category.toLowerCase().includes(kw)
        ).length;
        return { video, score: matchScore + titleMatches };
      });

      const matched = scored
        .filter((s) => s.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((s) => s.video);

      setSuggestedVideos(matched.length > 0 ? matched : trainingVideos.slice(0, 5));
      // Auto-select top 3
      const autoSelect = new Set(matched.slice(0, 3).map((v) => v.id));
      setSelectedVideos(autoSelect);

      // Generate assignment title from filename
      const baseName = fileName.replace(/\.[^.]+$/, '').replace(/[_-]/g, ' ');
      setAssignmentTitle(`Training: ${baseName}`);

      setCurrentStep('topics');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract topics');
      setCurrentStep('upload');
    } finally {
  
    }
  };

  // ── Video Selection ──────────────────────────────────────────────────
  const toggleVideo = (videoId: string) => {
    setSelectedVideos((prev) => {
      const next = new Set(prev);
      if (next.has(videoId)) next.delete(videoId);
      else next.add(videoId);
      return next;
    });
  };

  // ── Trainee Selection ────────────────────────────────────────────────
  const toggleTrainee = (traineeId: string) => {
    setSelectedTrainees((prev) => {
      const next = new Set(prev);
      if (next.has(traineeId)) next.delete(traineeId);
      else next.add(traineeId);
      return next;
    });
  };

  const selectAllTrainees = () => {
    if (selectedTrainees.size === traineeOverviews.length) {
      setSelectedTrainees(new Set());
    } else {
      setSelectedTrainees(new Set(traineeOverviews.map((t) => t.id)));
    }
  };

  // ── Assign ───────────────────────────────────────────────────────────
  const handleAssign = () => {
    // In production, this would POST to the backend API
    setCurrentStep('done');
  };

  // ── Reset ────────────────────────────────────────────────────────────
  const resetFlow = () => {
    setCurrentStep('upload');
    setFileName('');
    setFileContent('');
    setExtractedTopics([]);
    setSuggestedVideos([]);
    setSelectedVideos(new Set());
    setSelectedTrainees(new Set());
    setAssignmentTitle('');
    setDueDate('');
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const stepIdx = getStepIndex(currentStep);

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Content Upload & Assign"
        subtitle="Upload training documents, extract topics with AI, and assign video content to trainees"
        icon={Upload}
      />

      {/* ── Stepper ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between bg-iaf-navy/60 border border-iaf-navy-light/30 rounded-lg p-4">
        {STEPS.map((step, i) => {
          const isActive = i === stepIdx;
          const isCompleted = i < stepIdx;
          return (
            <div key={step.key} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all',
                    isCompleted
                      ? 'bg-iaf-success border-iaf-success text-white'
                      : isActive
                        ? 'bg-iaf-gold/20 border-iaf-gold text-iaf-gold'
                        : 'bg-iaf-navy-light/30 border-iaf-navy-light/50 text-iaf-sky/40'
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                <span
                  className={cn(
                    'text-xs font-medium text-center',
                    isActive ? 'text-iaf-gold' : isCompleted ? 'text-iaf-success' : 'text-iaf-sky/40'
                  )}
                >
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={cn(
                    'flex-1 h-0.5 mx-3 mt-[-20px]',
                    i < stepIdx ? 'bg-iaf-success' : 'bg-iaf-navy-light/30'
                  )}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* ── Error Banner ────────────────────────────────────────────── */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
          <button onClick={() => setError(null)} className="ml-auto">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          STEP 1: Upload Document
          ═══════════════════════════════════════════════════════════════ */}
      {currentStep === 'upload' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
              <CardHeader>
                <CardTitle className="text-lg text-iaf-sky flex items-center gap-2">
                  <FileUp className="w-5 h-5 text-iaf-gold" />
                  Upload Training Document
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className={cn(
                    'border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all',
                    fileName
                      ? 'border-iaf-success/50 bg-iaf-success/5'
                      : 'border-iaf-navy-light/50 hover:border-iaf-gold/50 hover:bg-iaf-gold/5'
                  )}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  {fileName ? (
                    <div className="space-y-3">
                      <div className="w-16 h-16 mx-auto rounded-full bg-iaf-success/20 flex items-center justify-center">
                        <FileText className="w-8 h-8 text-iaf-success" />
                      </div>
                      <div>
                        <p className="text-lg font-medium text-iaf-sky">{fileName}</p>
                        <p className="text-sm text-iaf-sky/50 mt-1">File ready for AI analysis</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-iaf-navy-light text-iaf-sky/60"
                        onClick={(e) => {
                          e.stopPropagation();
                          resetFlow();
                        }}
                      >
                        <X className="w-4 h-4 mr-1" /> Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="w-16 h-16 mx-auto rounded-full bg-iaf-navy-light/50 flex items-center justify-center">
                        <Upload className="w-8 h-8 text-iaf-sky/40" />
                      </div>
                      <div>
                        <p className="text-lg font-medium text-iaf-sky">
                          Drop your training document here
                        </p>
                        <p className="text-sm text-iaf-sky/50 mt-1">
                          Supports PDF, DOCX, and TXT files
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        className="border-iaf-gold/50 text-iaf-gold hover:bg-iaf-gold/10"
                      >
                        Browse Files
                      </Button>
                    </div>
                  )}
                </div>

                {fileName && (
                  <div className="mt-6 flex justify-end">
                    <Button
                      onClick={extractTopics}
                      className="bg-iaf-gold hover:bg-iaf-gold-light text-iaf-navy-dark gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      Extract Topics with AI
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Side info */}
          <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
            <CardHeader>
              <CardTitle className="text-lg text-iaf-sky flex items-center gap-2">
                <Brain className="w-5 h-5 text-iaf-cyan" />
                How It Works
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { step: '1', title: 'Upload Document', desc: 'Upload any training PDF, DOCX, or TXT document' },
                { step: '2', title: 'AI Extracts Topics', desc: 'AI analyzes the document and identifies key training topics' },
                { step: '3', title: 'Video Matching', desc: 'System suggests relevant training videos based on topics' },
                { step: '4', title: 'Assign to Trainees', desc: 'Select videos and assign them to your trainees' },
              ].map((item) => (
                <div key={item.step} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-iaf-gold/20 flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-iaf-gold">{item.step}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-iaf-sky">{item.title}</p>
                    <p className="text-xs text-iaf-sky/50">{item.desc}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          STEP: Extracting (Loading State)
          ═══════════════════════════════════════════════════════════════ */}
      {currentStep === 'extracting' && (
        <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
          <CardContent className="py-20">
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-iaf-gold/20 flex items-center justify-center">
                  <Brain className="w-10 h-10 text-iaf-gold" />
                </div>
                <Loader2 className="absolute -top-2 -right-2 w-8 h-8 text-iaf-cyan animate-spin" />
              </div>
              <div className="text-center">
                <h3 className="text-xl font-semibold text-iaf-sky">AI is Analyzing Your Document</h3>
                <p className="text-sm text-iaf-sky/50 mt-2">
                  Extracting training topics from <span className="text-iaf-gold">{fileName}</span>
                </p>
                <p className="text-xs text-iaf-sky/30 mt-1">Powered by Llama 3.1 via Groq</p>
              </div>
              <div className="flex gap-1 mt-4">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-3 h-3 rounded-full bg-iaf-gold animate-bounce"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          STEP 2: Extracted Topics
          ═══════════════════════════════════════════════════════════════ */}
      {currentStep === 'topics' && (
        <div className="space-y-6">
          <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg text-iaf-sky flex items-center gap-2">
                <Brain className="w-5 h-5 text-iaf-gold" />
                Extracted Topics from <span className="text-iaf-gold ml-1">{fileName}</span>
              </CardTitle>
              <Badge variant="outline" className="border-iaf-success/50 text-iaf-success">
                {extractedTopics.length} Topics Found
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {extractedTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className="p-4 rounded-lg bg-iaf-navy-light/30 border border-iaf-navy-light/50 hover:border-iaf-gold/30 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="text-sm font-medium text-iaf-sky">{topic.name}</h4>
                      <Badge
                        variant="outline"
                        className={cn(
                          'text-[10px] shrink-0',
                          topic.confidence >= 0.9
                            ? 'border-iaf-success/50 text-iaf-success'
                            : topic.confidence >= 0.7
                              ? 'border-iaf-warning/50 text-iaf-warning'
                              : 'border-iaf-sky/30 text-iaf-sky/50'
                        )}
                      >
                        {Math.round(topic.confidence * 100)}%
                      </Badge>
                    </div>
                    <p className="text-xs text-iaf-sky/50 mb-3">{topic.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {topic.keywords.map((kw, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 text-[10px] bg-iaf-cyan/10 text-iaf-cyan rounded-full"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep('upload')}
                  className="border-iaf-navy-light text-iaf-sky gap-2"
                >
                  <ChevronLeft className="w-4 h-4" /> Back
                </Button>
                <Button
                  onClick={() => setCurrentStep('videos')}
                  className="bg-iaf-gold hover:bg-iaf-gold-light text-iaf-navy-dark gap-2"
                >
                  View Matching Videos
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          STEP 3: Video Selection
          ═══════════════════════════════════════════════════════════════ */}
      {currentStep === 'videos' && (
        <div className="space-y-6">
          <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg text-iaf-sky flex items-center gap-2">
                <Video className="w-5 h-5 text-iaf-cyan" />
                Suggested Training Videos
              </CardTitle>
              <Badge variant="outline" className="border-iaf-gold/50 text-iaf-gold">
                {selectedVideos.size} Selected
              </Badge>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-iaf-sky/50 mb-4">
                AI has matched these videos to the extracted topics. Select the ones you want to assign.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {suggestedVideos.map((video) => {
                  const isSelected = selectedVideos.has(video.id);
                  return (
                    <div
                      key={video.id}
                      className={cn(
                        'flex gap-4 p-4 rounded-lg border cursor-pointer transition-all',
                        isSelected
                          ? 'bg-iaf-gold/10 border-iaf-gold/50'
                          : 'bg-iaf-navy-light/20 border-iaf-navy-light/30 hover:border-iaf-navy-light/60'
                      )}
                      onClick={() => toggleVideo(video.id)}
                    >
                      <div className="relative shrink-0">
                        <img
                          src={video.thumbnail}
                          alt={video.title}
                          className="w-32 h-20 object-cover rounded-md"
                        />
                        <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/70 rounded text-[10px] text-white">
                          {video.duration}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-2">
                          <div
                            className={cn(
                              'w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors',
                              isSelected
                                ? 'bg-iaf-gold border-iaf-gold'
                                : 'border-iaf-navy-light/60'
                            )}
                          >
                            {isSelected && <Check className="w-3 h-3 text-iaf-navy-dark" />}
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm font-medium text-iaf-sky leading-tight">
                              {video.title}
                            </h4>
                            <p className="text-xs text-iaf-sky/40 mt-1 line-clamp-2">
                              {video.description}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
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
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Browse all videos */}
              {suggestedVideos.length < trainingVideos.length && (
                <div className="mt-4 pt-4 border-t border-iaf-navy-light/30">
                  <button
                    onClick={() => setSuggestedVideos(trainingVideos)}
                    className="flex items-center gap-2 text-sm text-iaf-cyan hover:text-iaf-cyan/80 transition-colors"
                  >
                    <Search className="w-4 h-4" />
                    Browse all {trainingVideos.length} videos in library
                  </button>
                </div>
              )}

              <div className="mt-6 flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep('topics')}
                  className="border-iaf-navy-light text-iaf-sky gap-2"
                >
                  <ChevronLeft className="w-4 h-4" /> Back
                </Button>
                <Button
                  onClick={() => setCurrentStep('assign')}
                  disabled={selectedVideos.size === 0}
                  className="bg-iaf-gold hover:bg-iaf-gold-light text-iaf-navy-dark gap-2 disabled:opacity-50"
                >
                  Assign to Trainees ({selectedVideos.size} videos)
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          STEP 4: Assign to Trainees
          ═══════════════════════════════════════════════════════════════ */}
      {currentStep === 'assign' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Assignment Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
              <CardHeader>
                <CardTitle className="text-lg text-iaf-sky flex items-center gap-2">
                  <FileText className="w-5 h-5 text-iaf-gold" />
                  Assignment Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm text-iaf-sky/60 mb-1 block">Assignment Title</label>
                  <Input
                    value={assignmentTitle}
                    onChange={(e) => setAssignmentTitle(e.target.value)}
                    className="bg-iaf-navy-light/50 border-iaf-navy-light text-iaf-sky"
                    placeholder="Enter assignment title..."
                  />
                </div>
                <div>
                  <label className="text-sm text-iaf-sky/60 mb-1 block">Due Date</label>
                  <Input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="bg-iaf-navy-light/50 border-iaf-navy-light text-iaf-sky"
                  />
                </div>

                {/* Selected Videos Summary */}
                <div>
                  <label className="text-sm text-iaf-sky/60 mb-2 block">
                    Selected Videos ({selectedVideos.size})
                  </label>
                  <div className="space-y-2">
                    {trainingVideos
                      .filter((v) => selectedVideos.has(v.id))
                      .map((video) => (
                        <div
                          key={video.id}
                          className="flex items-center gap-3 p-2 rounded-lg bg-iaf-navy-light/20"
                        >
                          <Video className="w-4 h-4 text-iaf-cyan shrink-0" />
                          <span className="text-sm text-iaf-sky flex-1 truncate">{video.title}</span>
                          <span className="text-xs text-iaf-sky/40">{video.duration}</span>
                          <button
                            onClick={() => toggleVideo(video.id)}
                            className="text-iaf-sky/30 hover:text-iaf-alert transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Topics Summary */}
                <div>
                  <label className="text-sm text-iaf-sky/60 mb-2 block">Covered Topics</label>
                  <div className="flex flex-wrap gap-2">
                    {extractedTopics.map((topic) => (
                      <Badge
                        key={topic.id}
                        variant="outline"
                        className="border-iaf-cyan/30 text-iaf-cyan"
                      >
                        {topic.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Trainee Selection */}
          <div className="space-y-6">
            <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg text-iaf-sky flex items-center gap-2">
                  <Users className="w-5 h-5 text-iaf-gold" />
                  Select Trainees
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={selectAllTrainees}
                  className="text-xs text-iaf-gold hover:text-iaf-gold-light hover:bg-iaf-gold/10"
                >
                  {selectedTrainees.size === traineeOverviews.length ? 'Deselect All' : 'Select All'}
                </Button>
              </CardHeader>
              <CardContent className="space-y-2">
                {traineeOverviews.map((trainee) => {
                  const isSelected = selectedTrainees.has(trainee.id);
                  return (
                    <div
                      key={trainee.id}
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all',
                        isSelected
                          ? 'bg-iaf-gold/10 border border-iaf-gold/30'
                          : 'bg-iaf-navy-light/20 border border-transparent hover:bg-iaf-navy-light/40'
                      )}
                      onClick={() => toggleTrainee(trainee.id)}
                    >
                      <div
                        className={cn(
                          'w-5 h-5 rounded border-2 flex items-center justify-center transition-colors',
                          isSelected ? 'bg-iaf-gold border-iaf-gold' : 'border-iaf-navy-light/60'
                        )}
                      >
                        {isSelected && <Check className="w-3 h-3 text-iaf-navy-dark" />}
                      </div>
                      <img
                        src={trainee.avatar}
                        alt={trainee.name}
                        className="w-8 h-8 rounded-full bg-iaf-navy-light"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-iaf-sky truncate">{trainee.name}</p>
                        <p className="text-xs text-iaf-sky/40">{trainee.rank}</p>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="space-y-2">
              <Button
                onClick={handleAssign}
                disabled={selectedTrainees.size === 0 || !assignmentTitle.trim()}
                className="w-full bg-iaf-gold hover:bg-iaf-gold-light text-iaf-navy-dark gap-2 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                Assign to {selectedTrainees.size} Trainee{selectedTrainees.size !== 1 ? 's' : ''}
              </Button>
              <Button
                variant="outline"
                onClick={() => setCurrentStep('videos')}
                className="w-full border-iaf-navy-light text-iaf-sky gap-2"
              >
                <ChevronLeft className="w-4 h-4" /> Back to Videos
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          STEP 5: Done
          ═══════════════════════════════════════════════════════════════ */}
      {currentStep === 'done' && (
        <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
          <CardContent className="py-16">
            <div className="flex flex-col items-center gap-6 text-center">
              <div className="w-20 h-20 rounded-full bg-iaf-success/20 flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-iaf-success" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-iaf-sky">Assignment Created Successfully!</h3>
                <p className="text-sm text-iaf-sky/50 mt-2 max-w-md mx-auto">
                  <span className="text-iaf-gold">{selectedVideos.size} videos</span> have been assigned
                  to <span className="text-iaf-gold">{selectedTrainees.size} trainees</span> from the
                  document <span className="text-iaf-cyan">{fileName}</span>.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-8 mt-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-iaf-gold">{extractedTopics.length}</p>
                  <p className="text-xs text-iaf-sky/50">Topics Extracted</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-iaf-cyan">{selectedVideos.size}</p>
                  <p className="text-xs text-iaf-sky/50">Videos Assigned</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-iaf-success">{selectedTrainees.size}</p>
                  <p className="text-xs text-iaf-sky/50">Trainees Notified</p>
                </div>
              </div>

              <div className="flex gap-3 mt-4">
                <Button
                  onClick={resetFlow}
                  className="bg-iaf-gold hover:bg-iaf-gold-light text-iaf-navy-dark gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Upload Another Document
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
