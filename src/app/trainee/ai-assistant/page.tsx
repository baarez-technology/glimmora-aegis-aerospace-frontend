import { useState, useRef, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { chatMessages } from '@/data/mockData';
import { cn } from '@/lib/utils';
import {
  Bot,
  Send,
  User,
  Sparkles,
  BookOpen,
  Wrench,
  Plane,
  Cpu,
  Lightbulb,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';

// ─── AI API Config ──────────────────────────────────────────────────────────
const AI_API_KEY = import.meta.env.VITE_GROQ_API_KEY || import.meta.env.VITE_OPENROUTER_API_KEY;
const IS_OPENROUTER = AI_API_KEY?.startsWith('sk-or-');

const AI_API_URL = IS_OPENROUTER 
  ? 'https://openrouter.ai/api/v1/chat/completions'
  : 'https://api.groq.com/openai/v1/chat/completions';

const AI_MODEL = IS_OPENROUTER
  ? 'meta-llama/llama-3.1-8b-instruct'
  : 'llama-3.1-8b-instant';

const SYSTEM_PROMPT = `You are an expert AI training assistant for the Indian Air Force (IAF).
You specialise in:
- Su-30MKI, MiG-29, Tejas, and other IAF aircraft systems
- Engine procedures (AL-31FP, R-29B, Kaveri)
- Hydraulics, avionics, radar, and weapons systems
- Pre-flight / post-flight checklists
- Emergency and abnormal procedures
- Maintenance and troubleshooting

Always provide structured, step-by-step answers where applicable.
Use **bold** for critical parameters and warnings.
Cite sources like "IAF Technical Manual" or "OEM documentation" when relevant.
If you are unsure, say so — never fabricate safety-critical procedures.`;
// ─────────────────────────────────────────────────────────────────────────────

const quickQuestions = [
  { icon: BookOpen, label: 'Engine start procedure', query: 'What is the engine start procedure for AL-31FP?' },
  { icon: Wrench,   label: 'Hydraulic system check',  query: 'How do I check hydraulic system pressure?' },
  { icon: Plane,    label: 'Pre-flight checklist',     query: 'What is the pre-flight checklist for Su-30MKI?' },
  { icon: Cpu,      label: 'Avionics troubleshooting', query: 'How to troubleshoot radar system issues?' },
];

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: string[];
  error?: boolean;
}

// ── Markdown renderer: **bold**, numbered lists, bullet lists ─────────────────
function renderMarkdown(text: string) {
  return text.split('\n').map((line, i) => {
    const numbered = line.match(/^(\d+)\.\s+(.*)/);
    const bullet   = line.match(/^[-•✓]\s+(.*)/);

    const renderInline = (raw: string) => {
      const parts = raw.split(/\*\*(.*?)\*\*/g);
      return parts.map((part, j) =>
        j % 2 === 1
          ? <strong key={j} className="text-white font-semibold">{part}</strong>
          : <span key={j}>{part}</span>
      );
    };

    if (numbered) {
      return (
        <div key={i} className="flex gap-2 mb-1">
          <span className="text-iaf-gold font-semibold shrink-0">{numbered[1]}.</span>
          <span>{renderInline(numbered[2])}</span>
        </div>
      );
    }
    if (bullet) {
      return (
        <div key={i} className="flex gap-2 mb-1">
          <span className="text-iaf-cyan shrink-0">•</span>
          <span>{renderInline(bullet[1])}</span>
        </div>
      );
    }
    if (line.trim() === '') return <div key={i} className="h-2" />;
    return <div key={i} className="mb-1">{renderInline(line)}</div>;
  });
}
// ─────────────────────────────────────────────────────────────────────────────

const toGroqHistory = (msgs: Message[]) =>
  msgs.filter((m) => !m.error).map(({ role, content }) => ({ role, content }));

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>(chatMessages);
  const [input, setInput]       = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const callAI = async (userText: string, history: Message[]): Promise<string> => {
    if (!AI_API_KEY) throw new Error('AI API Key is not set. Add it to your app/.env file.');

    const response = await fetch(AI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${AI_API_KEY}`,
        ...(IS_OPENROUTER && {
          'HTTP-Referer': window.location.origin,
          'X-Title': 'IAF Training Platform',
        }),
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...toGroqHistory(history),
          { role: 'user', content: userText },
        ],
        temperature: 0.4,
        max_tokens: 1024,
        stream: false,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err?.error?.message ?? `Groq API error ${response.status}`);
    }
    const data = await response.json();
    return data.choices?.[0]?.message?.content ?? 'No response received.';
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    setApiError(null);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const aiText = await callAI(userMessage.content, messages);
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiText,
        timestamp: new Date().toISOString(),
        sources: [IS_OPENROUTER ? 'OpenRouter · Llama 3.1' : 'Groq · Llama 3.1', 'IAF Training Context'],
      }]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setApiError(msg);
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `⚠️ Could not get a response: ${msg}`,
        timestamp: new Date().toISOString(),
        error: true,
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    setApiError(null);
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: 'Welcome to the IAF Training Intelligence Platform. I am your AI training assistant powered by Llama 3.1. How can I help you today?',
      timestamp: new Date().toISOString(),
    }]);
  };

  return (
    // Outer wrapper: full remaining viewport height, no overflow
    <div className="flex flex-col h-[calc(100vh-4rem)] p-4 gap-3 overflow-hidden">

      {/* Header */}
      <div className="shrink-0">
        <PageHeader
          title="AI Training Assistant"
          subtitle="Ask questions about aircraft systems, procedures, and training materials"
          icon={Bot}
          actions={
            <Button variant="outline" size="sm" onClick={clearChat}
              className="border-iaf-navy-light text-iaf-sky hover:bg-iaf-navy-light/50">
              <RotateCcw className="w-4 h-4 mr-2" />
              Clear Chat
            </Button>
          }
        />
      </div>

      {/* API key missing banner */}
      {!AI_API_KEY && (
        <div className="shrink-0 flex items-center gap-2 rounded-lg border border-yellow-500/40 bg-yellow-500/10 px-4 py-2 text-sm text-yellow-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>
            <strong>AI API Key</strong> is not set. Get a key at{' '}
            <a href="https://openrouter.ai" target="_blank" rel="noreferrer" className="underline">
              openrouter.ai
            </a>{' '}
            and add it to your <code>app/.env</code> file as <code>VITE_OPENROUTER_API_KEY</code>.
          </span>
        </div>
      )}

      {apiError && AI_API_KEY && (
        <div className="shrink-0 flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {apiError}
        </div>
      )}

      {/* Body: sidebar + chat — fills all remaining space */}
      <div className="flex flex-1 gap-4 min-h-0 overflow-hidden">

        {/* ── Left sidebar ─────────────────────────────────────────── */}
        <div className="hidden lg:flex flex-col gap-4 w-60 shrink-0 overflow-y-auto">
          <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-iaf-gold" />
                <h3 className="text-sm font-medium text-iaf-sky">Quick Questions</h3>
              </div>
              <div className="space-y-2">
                {quickQuestions.map((item, index) => (
                  <button key={index} onClick={() => setInput(item.query)}
                    className="w-full flex items-center gap-3 p-3 rounded-lg bg-iaf-navy-light/30 hover:bg-iaf-navy-light/50 transition-colors text-left">
                    <item.icon className="w-4 h-4 text-iaf-sky/60 shrink-0" />
                    <span className="text-sm text-iaf-sky/80 leading-tight">{item.label}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-iaf-cyan" />
                <h3 className="text-sm font-medium text-iaf-sky">AI Capabilities</h3>
              </div>
              <ul className="space-y-2 text-sm text-iaf-sky/60">
                {[
                  'Answer technical questions',
                  'Explain procedures step-by-step',
                  'Reference training materials',
                  'Provide troubleshooting guidance',
                  'Multi-turn conversation memory',
                ].map((cap) => (
                  <li key={cap} className="flex items-start gap-2">
                    <span className="text-iaf-cyan shrink-0 mt-0.5">•</span>
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[10px] text-iaf-sky/30">Powered by {IS_OPENROUTER ? 'OpenRouter' : 'Groq'} · Llama 3.1</p>
            </CardContent>
          </Card>
        </div>

        {/* ── Chat panel ───────────────────────────────────────────── */}
        <Card className="flex flex-col flex-1 min-w-0 min-h-0 bg-iaf-navy/60 border-iaf-navy-light/30 overflow-hidden">

          {/* Scrollable message list */}
          <ScrollArea className="flex-1 min-h-0 px-4 pt-4">
            <div className="space-y-4 pb-2">
              {messages.map((message) => (
                <div key={message.id}
                  className={cn('flex gap-3 items-start', message.role === 'user' && 'flex-row-reverse')}>

                  {/* Avatar */}
                  <div className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5',
                    message.role === 'assistant' ? 'bg-iaf-gold/20' : 'bg-iaf-cyan/20',
                  )}>
                    {message.role === 'assistant'
                      ? <Bot className="w-4 h-4 text-iaf-gold" />
                      : <User className="w-4 h-4 text-iaf-cyan" />}
                  </div>

                  {/* Bubble */}
                  <div className={cn(
                    'max-w-[78%] rounded-lg p-3 text-sm text-iaf-sky',
                    message.role === 'assistant'
                      ? message.error
                        ? 'bg-red-900/30 border border-red-500/30'
                        : 'bg-iaf-navy-light/50'
                      : 'bg-iaf-cyan/10 border border-iaf-cyan/30',
                  )}>
                    {message.role === 'assistant' && !message.error
                      ? <div className="leading-relaxed">{renderMarkdown(message.content)}</div>
                      : <p className="whitespace-pre-line leading-relaxed">{message.content}</p>
                    }

                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-3 pt-2 border-t border-iaf-navy-light/30">
                        <p className="text-xs text-iaf-sky/50 mb-1">Sources:</p>
                        <div className="flex flex-wrap gap-1">
                          {message.sources.map((src, idx) => (
                            <span key={idx}
                              className="text-[10px] px-2 py-0.5 bg-iaf-navy-light rounded text-iaf-sky/60">
                              {src}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <p className="text-[10px] text-iaf-sky/40 mt-2">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex gap-3 items-start">
                  <div className="w-8 h-8 rounded-full bg-iaf-gold/20 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-iaf-gold" />
                  </div>
                  <div className="bg-iaf-navy-light/50 rounded-lg p-3 flex items-center gap-1">
                    <span className="w-2 h-2 bg-iaf-sky/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-iaf-sky/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-iaf-sky/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}

              {/* Auto-scroll anchor */}
              <div ref={bottomRef} />
            </div>
          </ScrollArea>

          {/* Input bar — pinned to bottom, never scrolls away */}
          <div className="shrink-0 p-4 border-t border-iaf-navy-light/30">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                placeholder="Ask about aircraft systems, procedures, or training materials..."
                className="flex-1 bg-iaf-navy-light/50 border-iaf-navy-light text-iaf-sky placeholder:text-iaf-sky/40"
                disabled={isTyping}
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="bg-iaf-gold hover:bg-iaf-gold-light text-iaf-navy-dark disabled:opacity-50 shrink-0"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-iaf-sky/40 mt-2 text-center">
              Powered by {IS_OPENROUTER ? 'OpenRouter' : 'Groq'} · Llama 3.1 · Responses based on IAF training context
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}