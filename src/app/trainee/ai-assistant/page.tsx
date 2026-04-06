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

// ─── Groq API Config ─────────────────────────────────────────────────────────
// Get your FREE API key at: https://console.groq.com
// Add to your .env file:  VITE_GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxx
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY as string;
const GROQ_MODEL = 'llama-3.1-8b-instant'; // Free & fast. Alternatives: llama-3.3-70b-versatile, gemma2-9b-it
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// System prompt — customise to your IAF training context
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
Cite sources like "IAF Technical Manual", "NATOPS", or "OEM documentation" when relevant.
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

// Convert our Message[] to the format Groq expects
const toGroqHistory = (msgs: Message[]) =>
  msgs
    .filter((m) => !m.error)           // skip error messages
    .map(({ role, content }) => ({ role, content }));

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>(chatMessages);
  const [input, setInput]       = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // ── Core: call Groq API ────────────────────────────────────────────────────
  const callGroq = async (userText: string, history: Message[]): Promise<string> => {
    if (!GROQ_API_KEY) {
      throw new Error('VITE_GROQ_API_KEY is not set. Add it to your .env file.');
    }

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...toGroqHistory(history),
          { role: 'user', content: userText },
        ],
        temperature: 0.4,       // lower = more factual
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
  // ──────────────────────────────────────────────────────────────────────────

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
      // Pass existing messages as conversation history
      const aiText = await callGroq(userMessage.content, messages);

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiText,
        timestamp: new Date().toISOString(),
        sources: ['Groq · Llama 3 · IAF Training Context'],
      };
      setMessages((prev) => [...prev, aiResponse]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setApiError(msg);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `⚠️ Could not get a response: ${msg}`,
        timestamp: new Date().toISOString(),
        error: true,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickQuestion = (query: string) => setInput(query);

  const clearChat = () => {
    setApiError(null);
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: 'Welcome to the IAF Training Intelligence Platform. I am your AI training assistant powered by Llama 3. How can I help you today?',
      timestamp: new Date().toISOString(),
    }]);
  };

  return (
    <div className="p-6 h-[calc(100vh-4rem)] flex flex-col">
      <PageHeader
        title="AI Training Assistant"
        subtitle="Ask questions about aircraft systems, procedures, and training materials"
        icon={Bot}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={clearChat}
            className="border-iaf-navy-light text-iaf-sky hover:bg-iaf-navy-light/50"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Clear Chat
          </Button>
        }
      />

      {/* API key missing banner */}
      {!GROQ_API_KEY && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-yellow-500/40 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>
            <strong>VITE_GROQ_API_KEY</strong> is not set. Get a free key at{' '}
            <a href="https://console.groq.com" target="_blank" rel="noreferrer" className="underline">
              console.groq.com
            </a>{' '}
            and add it to your <code>.env</code> file.
          </span>
        </div>
      )}

      {/* General API error banner */}
      {apiError && GROQ_API_KEY && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {apiError}
        </div>
      )}

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-0">
        {/* Quick Questions Sidebar */}
        <div className="hidden lg:block space-y-4">
          <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-iaf-gold" />
                <h3 className="text-sm font-medium text-iaf-sky">Quick Questions</h3>
              </div>
              <div className="space-y-2">
                {quickQuestions.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuickQuestion(item.query)}
                    className="w-full flex items-center gap-3 p-3 rounded-lg bg-iaf-navy-light/30 hover:bg-iaf-navy-light/50 transition-colors text-left"
                  >
                    <item.icon className="w-4 h-4 text-iaf-sky/60" />
                    <span className="text-sm text-iaf-sky/80">{item.label}</span>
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
                    <span className="text-iaf-cyan">•</span>
                    {cap}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[10px] text-iaf-sky/30">
                Powered by Groq · Llama 3
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-3 flex flex-col min-h-0">
          <Card className="bg-iaf-navy/60 border-iaf-navy-light/30 flex-1 flex flex-col min-h-0">
            {/* Messages */}
            <ScrollArea className="flex-1 p-4" ref={scrollRef}>
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn('flex gap-3', message.role === 'user' && 'flex-row-reverse')}
                  >
                    <div
                      className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                        message.role === 'assistant' ? 'bg-iaf-gold/20' : 'bg-iaf-cyan/20',
                      )}
                    >
                      {message.role === 'assistant' ? (
                        <Bot className="w-4 h-4 text-iaf-gold" />
                      ) : (
                        <User className="w-4 h-4 text-iaf-cyan" />
                      )}
                    </div>
                    <div
                      className={cn(
                        'max-w-[80%] rounded-lg p-3',
                        message.role === 'assistant'
                          ? message.error
                            ? 'bg-red-900/30 border border-red-500/30'
                            : 'bg-iaf-navy-light/50'
                          : 'bg-iaf-cyan/10 border border-iaf-cyan/30',
                      )}
                    >
                      <div className="text-sm text-iaf-sky whitespace-pre-line">
                        {message.content}
                      </div>
                      {message.sources && message.sources.length > 0 && (
                        <div className="mt-3 pt-2 border-t border-iaf-navy-light/30">
                          <p className="text-xs text-iaf-sky/50 mb-1">Sources:</p>
                          <div className="flex flex-wrap gap-1">
                            {message.sources.map((source, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] px-2 py-0.5 bg-iaf-navy-light rounded text-iaf-sky/60"
                              >
                                {source}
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
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-iaf-gold/20 flex items-center justify-center">
                      <Bot className="w-4 h-4 text-iaf-gold" />
                    </div>
                    <div className="bg-iaf-navy-light/50 rounded-lg p-3">
                      <div className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-iaf-sky/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-iaf-sky/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-iaf-sky/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="p-4 border-t border-iaf-navy-light/30">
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
                  className="bg-iaf-gold hover:bg-iaf-gold-light text-iaf-navy-dark disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-iaf-sky/40 mt-2 text-center">
                Powered by Groq · Llama 3 · Free tier · Responses based on IAF training context
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}