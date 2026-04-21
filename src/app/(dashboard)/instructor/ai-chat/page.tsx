'use client';

import { useState, useRef, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Bot, Send, User, Sparkles, BookOpen, BarChart3, ClipboardList, FileText, Lightbulb } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const quickActions = [
  { label: 'Generate Lesson Plan', icon: BookOpen, prompt: 'Generate a lesson plan for Su-30MKI engine systems training' },
  { label: 'Create Assessment', icon: ClipboardList, prompt: 'Create an assessment for hydraulic systems fundamentals' },
  { label: 'Analyze Performance', icon: BarChart3, prompt: 'Analyze trainee performance trends for the current cohort' },
  { label: 'Debrief Summary', icon: FileText, prompt: 'Generate a debrief summary for today\'s simulation session' },
];

const mockResponses: Record<string, string> = {
  'lesson': '## Lesson Plan: Su-30MKI Engine Systems\n\n**Duration:** 2 hours\n**Target:** Type-rating trainees\n\n### Objectives\n1. Understand AL-31FP turbofan architecture\n2. Master startup/shutdown sequences\n3. Interpret engine instrument indications\n\n### Structure\n- **Theory (45 min):** Engine components, operating principles\n- **Interactive (30 min):** Digital twin exploration\n- **Practical (30 min):** Simulated startup procedures\n- **Assessment (15 min):** Quick knowledge check\n\n### Resources\n- FCOM Vol.1, Ch.3 - Engine Systems\n- Digital Twin: AL-31FP Model\n- Simulation: Engine Start Procedures',
  'assessment': '## Assessment: Hydraulic Systems Fundamentals\n\n**Type:** Written + Practical\n**Total Marks:** 100\n\n### Section A - Theory (40 marks)\n1. Describe the dual hydraulic system architecture (10)\n2. List normal operating pressures and limits (10)\n3. Explain emergency extension procedures (10)\n4. Identify hydraulic system components from diagram (10)\n\n### Section B - Practical (60 marks)\n1. Pre-flight hydraulic check (20)\n2. System isolation drill (20)\n3. Emergency gear extension (20)\n\n### Pass Criteria\n- Minimum 70% overall\n- Minimum 60% in practical section',
  'performance': '## Cohort Performance Analysis\n\n### Current Cohort: Batch 2024-A (8 trainees)\n\n**Overall Readiness:** 72% (Target: 80%)\n\n### Key Findings\n- **Top Performer:** Flt. Lt. Neha Gupta (88% readiness)\n- **Needs Attention:** Fg. Off. Rahul Kumar (52% readiness)\n- **Strongest Area:** Hydraulic Systems (avg 85%)\n- **Weakest Area:** Weapons Integration (avg 45%)\n\n### Recommendations\n1. Schedule remedial sessions for weapons systems\n2. Pair Rahul with Neha for peer mentoring\n3. Increase simulation hours for emergency procedures\n4. Consider extending training timeline by 1 week',
  'debrief': '## Debrief Summary - Simulation Session\n\n**Date:** Today | **Type:** Engine Fire Emergency\n**Participants:** 3 trainees\n\n### Performance Scores\n- Arjun Singh: 87% (Proficient)\n- Rahul Kumar: 62% (Developing)\n- Neha Gupta: 94% (Expert)\n\n### Observations\n- Arjun: Good throttle management, slight delay in fire suppression\n- Rahul: Hesitated on engine identification, needs more practice\n- Neha: Textbook execution, excellent CRM communication\n\n### Action Items\n- Rahul: Repeat engine fire drill (solo) before next group session\n- All: Review QRH Section 4.2 - Fire Emergency Procedures',
};

export default function InstructorAIChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: 'Welcome, Instructor. I\'m your AI Training Assistant. I can help you generate lesson plans, create assessments, analyze trainee performance, and prepare debrief summaries. How can I assist you today?', timestamp: new Date() },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const generateResponse = (query: string): string => {
    const lower = query.toLowerCase();
    if (lower.includes('lesson') || lower.includes('plan')) return mockResponses['lesson'];
    if (lower.includes('assessment') || lower.includes('quiz') || lower.includes('test')) return mockResponses['assessment'];
    if (lower.includes('performance') || lower.includes('analyze') || lower.includes('trend')) return mockResponses['performance'];
    if (lower.includes('debrief') || lower.includes('summary') || lower.includes('session')) return mockResponses['debrief'];
    return 'I can help you with:\n\n1. **Lesson Plan Generation** - Create structured training plans\n2. **Assessment Creation** - Design quizzes and practical evaluations\n3. **Performance Analysis** - Review trainee progress and trends\n4. **Debrief Summaries** - Prepare post-session reports\n\nPlease try one of the quick actions or ask me about any of these topics.';
  };

  const handleSend = (text?: string) => {
    const content = text || input.trim();
    if (!content) return;

    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', content, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const response = generateResponse(content);
      const aiMsg: Message = { id: `a-${Date.now()}`, role: 'assistant', content: response, timestamp: new Date() };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="AI Training Assistant" subtitle="Instructor-grade AI tools for lesson planning, assessment, and analysis" icon={Bot} />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Chat Area */}
        <div className="lg:col-span-3">
          <Card className="bg-white border-slate-200 shadow-sm h-[calc(100vh-220px)] flex flex-col">
            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={cn('flex gap-3', msg.role === 'user' && 'flex-row-reverse')}>
                  <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0', msg.role === 'assistant' ? 'bg-af-orange/10' : 'bg-af-blue/10')}>
                    {msg.role === 'assistant' ? <Bot className="w-4 h-4 text-af-orange" /> : <User className="w-4 h-4 text-af-blue" />}
                  </div>
                  <div className={cn('max-w-[80%] rounded-2xl px-4 py-3', msg.role === 'assistant' ? 'bg-slate-50 border border-slate-100' : 'bg-af-blue text-white')}>
                    <div className={cn('text-sm whitespace-pre-wrap', msg.role === 'assistant' ? 'text-slate-700' : 'text-white')}>
                      {msg.content}
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-xl bg-af-orange/10 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-af-orange" />
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-af-orange/40 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-af-orange/40 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                      <div className="w-2 h-2 bg-af-orange/40 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="px-4 pb-2 flex gap-2 flex-wrap">
              {quickActions.map((action) => (
                <button key={action.label} onClick={() => handleSend(action.prompt)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-af-orange/10 text-af-orange text-xs font-medium border border-af-orange/20 hover:bg-af-orange/20 transition-colors">
                  <action.icon className="w-3.5 h-3.5" />
                  {action.label}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-slate-100">
              <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-3">
                <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about lesson plans, assessments, performance..." className="flex-1" />
                <Button type="submit" className="bg-af-orange text-white hover:bg-af-orange/90" disabled={!input.trim() || isTyping}>
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </Card>
        </div>

        {/* Capabilities Sidebar */}
        <div className="space-y-4">
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-af-orange" />
                AI Capabilities
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { icon: BookOpen, label: 'Lesson Plan Generation', desc: 'Structured training plans with objectives' },
                { icon: BarChart3, label: 'Performance Analysis', desc: 'Trainee progress and trend insights' },
                { icon: ClipboardList, label: 'Content Suggestions', desc: 'Recommended modules and materials' },
                { icon: FileText, label: 'Debrief Preparation', desc: 'Auto-generated session summaries' },
              ].map((cap) => (
                <div key={cap.label} className="flex items-start gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-af-orange/10 flex items-center justify-center flex-shrink-0">
                    <cap.icon className="w-4 h-4 text-af-orange" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">{cap.label}</p>
                    <p className="text-[10px] text-slate-400">{cap.desc}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-af-orange/5 border-af-orange/20">
            <CardContent className="p-4">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-af-orange mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-af-orange">Pro Tip</p>
                  <p className="text-[10px] text-slate-500 mt-1">Use specific trainee names and topics for more targeted responses.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
