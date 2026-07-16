'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Compass, Sparkles, Send, CheckCircle2, Circle, ArrowRight, Loader2, Info } from 'lucide-react';
import confetti from 'canvas-confetti';
import Sidebar from '@/components/Sidebar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ExtractedParams {
  source: string | null;
  destination: string | null;
  duration: number | null;
  travellers: number | null;
  budget: string | null;
  season: string | null;
  interests: string[] | null;
}

export default function ChatPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const chatBottomRef = useRef<HTMLDivElement>(null);
  
  // Chat History state
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello! I am your AI Travel Planner. Let's design your next journey together. Where would you like to travel, and where are you starting from?",
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  // Parameter Checklist state
  const [extractedParams, setExtractedParams] = useState<ExtractedParams>({
    source: null,
    destination: null,
    duration: null,
    travellers: null,
    budget: null,
    season: null,
    interests: null,
  });

  // Trip Generation Overlay states
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const generationSteps = [
    'Mapping route structure with Gemini...',
    'Fetching live hotel listings from Google Places...',
    'Querying cafe and dining spots via Places details...',
    'Checking current & forecasted weather at destination...',
    'Synthesizing costs, packing checklists, and finalized itinerary...',
    'Saving trip parameters to database...',
  ];

  // Auto Scroll Chat
  const scrollToBottom = () => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isStreaming]);

  // Form submit to AI Chat Route
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isStreaming) return;

    const userText = inputValue;
    setInputValue('');
    
    // Add User message
    const updatedMessages = [...messages, { role: 'user', content: userText } as Message];
    setMessages(updatedMessages);
    setIsStreaming(true);

    // Prepare assistant slot
    setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages }),
      });

      if (!response.body) {
        throw new Error('ReadableStream not supported by browser.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let accumulatedText = '';

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        const chunkValue = decoder.decode(value);
        accumulatedText += chunkValue;

        // Parse Chat vs Metadata
        const parts = accumulatedText.split('|||METADATA|||');
        let chatText = parts[0] || '';
        const metadataStr = parts[1] || '';

        // Clean trailing partial matches of "|||METADATA|||" to avoid HMR/streaming text flickering
        const delimiter = '|||METADATA|||';
        for (let i = delimiter.length; i > 0; i--) {
          const partial = delimiter.substring(0, i);
          if (chatText.endsWith(partial)) {
            chatText = chatText.substring(0, chatText.length - partial.length);
            break;
          }
        }

        // Update assistant message bubble (excluding the metadata suffix)
        setMessages((prev) => {
          const next = [...prev];
          if (next.length > 0) {
            next[next.length - 1] = { role: 'assistant', content: chatText };
          }
          return next;
        });

        // Parse parameters if present
        if (metadataStr) {
          try {
            const cleanMeta = metadataStr.trim();
            if (cleanMeta.endsWith('}')) {
              const parsed = JSON.parse(cleanMeta);
              setExtractedParams(parsed);
            }
          } catch {
            // JSON is still streaming, wait for it to complete
          }
        }
      }
    } catch (error) {
      console.error('Error streaming chat:', error);
      setMessages((prev) => {
        const next = [...prev];
        if (next.length > 0) {
          next[next.length - 1] = {
            role: 'assistant',
            content: 'Sorry, I encountered an issue. Let me try again.',
          };
        }
        return next;
      });
    } finally {
      setIsStreaming(false);
    }
  };

  // Check if minimum parameters are extracted (Destination, Duration, Travellers, Budget)
  const isReadyToGenerate =
    !!extractedParams.destination &&
    !!extractedParams.duration &&
    !!extractedParams.travellers &&
    !!extractedParams.budget;

  // Calculate parameters completion progress (out of 7)
  const getProgress = () => {
    const keys: (keyof ExtractedParams)[] = [
      'source',
      'destination',
      'duration',
      'travellers',
      'budget',
      'season',
      'interests',
    ];
    const filled = keys.filter((k) => {
      const val = extractedParams[k];
      if (Array.isArray(val)) return val.length > 0;
      return val !== null;
    });
    return Math.round((filled.length / 7) * 100);
  };

  // Generation Orchestrator
  const generateTripMutation = useMutation({
    mutationFn: async () => {
      setIsGenerating(true);
      setGenerationStep(0);

      // Step 0 - 1: Call generation endpoint
      const genInterval = setInterval(() => {
        setGenerationStep((prev) => Math.min(prev + 1, 4));
      }, 3500);

      const generateRes = await fetch('/api/generate-trip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: extractedParams.source,
          destination: extractedParams.destination,
          duration: extractedParams.duration,
          travellers: extractedParams.travellers,
          budget: extractedParams.budget,
          season: extractedParams.season,
          interests: extractedParams.interests,
        }),
      });

      clearInterval(genInterval);

      if (!generateRes.ok) {
        throw new Error('Failed to generate trip data');
      }

      const tripData = await generateRes.json();
      
      // Step 5: Save to Supabase
      setGenerationStep(5);
      
      const saveRes = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `Trip to ${extractedParams.destination}`,
          destination: extractedParams.destination,
          durationDays: extractedParams.duration,
          tripData,
        }),
      });

      if (!saveRes.ok) {
        throw new Error('Failed to save trip to database');
      }

      return saveRes.json();
    },
    onSuccess: (savedTrip) => {
      // Invalidate dashboard queries
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      
      // Explosion confetti!
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
      });

      // Redirect user to the new trip viewer
      setTimeout(() => {
        router.push(`/trip/${savedTrip.id}`);
      }, 1000);
    },
    onError: (err) => {
      console.error(err);
      alert('Generation failed. Please try chatting to check your keys.');
      setIsGenerating(false);
    },
  });

  // Render markdown text bubbles
  const renderMessageContent = (content: string) => {
    const lines = content.split('\n');
    return (
      <div className="space-y-1.5 text-slate-700">
        {lines.map((line, i) => {
          if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
            return (
              <ul key={i} className="list-disc pl-5 text-sm my-0.5">
                <li>{parseBoldText(line.trim().substring(2))}</li>
              </ul>
            );
          }
          if (line.trim() === '') return <div key={i} className="h-1.5" />;
          return <p key={i} className="text-sm leading-relaxed">{parseBoldText(line)}</p>;
        })}
      </div>
    );
  };

  const parseBoldText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-bold text-slate-800">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="flex bg-slate-50/50 min-h-screen">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Panel Space */}
      <main className="flex-1 flex flex-col md:flex-row max-h-screen relative">
        {/* Left Side: Chat Workspace */}
        <section className="flex-1 flex flex-col h-full bg-white border-r border-slate-100">
          <header className="p-6 border-b border-slate-50 flex items-center justify-between shrink-0">
            <div>
              <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary animate-pulse" /> Travel Planner Assistant
              </h1>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                Tell the AI where you want to go. It will extract parameters dynamically.
              </p>
            </div>
          </header>

          {/* Messages Container */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6">
            {messages.map((message, i) => (
              <div
                key={i}
                className={`flex gap-4 max-w-xl ${
                  message.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                {/* Avatar Icon */}
                <div
                  className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 border text-sm font-semibold shadow-sm ${
                    message.role === 'user'
                      ? 'bg-primary text-white border-primary'
                      : 'bg-sky-50 text-primary border-sky-100'
                  }`}
                >
                  {message.role === 'user' ? 'U' : <Compass className="h-4.5 w-4.5" />}
                </div>

                {/* Message Bubble */}
                <div
                  className={`px-4.5 py-3 rounded-2xl ${
                    message.role === 'user'
                      ? 'bg-slate-100 text-slate-800 rounded-tr-none'
                      : 'bg-slate-50/60 border border-slate-100/60 rounded-tl-none'
                  }`}
                >
                  {message.content === '' && isStreaming ? (
                    <div className="flex items-center gap-1.5 py-1 text-slate-400 text-sm font-medium">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" /> Thinking...
                    </div>
                  ) : (
                    renderMessageContent(message.content)
                  )}
                </div>
              </div>
            ))}
            <div ref={chatBottomRef} />
          </div>

          {/* Form Input Bar */}
          <form onSubmit={handleSendMessage} className="p-6 border-t border-slate-100 shrink-0">
            <div className="flex bg-slate-50 border border-slate-100 p-2 rounded-xl items-center focus-within:ring-2 focus-within:ring-ring focus-within:bg-white transition-all">
              <input
                type="text"
                placeholder="Ask me: 'I want to travel from Karnal to Ladakh for 10 days with 2 friends...'"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isStreaming}
                className="flex-1 bg-transparent px-3 text-sm focus:outline-none placeholder:text-slate-400"
              />
              <Button
                type="submit"
                size="icon"
                disabled={!inputValue.trim() || isStreaming}
                className="h-9 w-9 rounded-lg shadow-sm"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </section>

        {/* Right Side: Parameter Tracking Sidebar */}
        <section className="w-80 p-6 flex flex-col justify-between overflow-y-auto max-h-screen bg-slate-50/30">
          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Trip Configuration</h2>
              <p className="text-[10px] text-slate-400 font-medium">Extracted parameter checklist</p>
            </div>

            {/* Progress bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-bold text-slate-500">
                <span>COMPLETION STATE</span>
                <span>{getProgress()}%</span>
              </div>
              <div className="w-full bg-slate-200/60 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-primary h-full transition-all duration-300"
                  style={{ width: `${getProgress()}%` }}
                />
              </div>
            </div>

            {/* Parameter checklist */}
            <div className="space-y-3.5 pt-2">
              {[
                { label: 'Source', value: extractedParams.source, required: false },
                { label: 'Destination', value: extractedParams.destination, required: true },
                { label: 'Duration (Days)', value: extractedParams.duration, required: true },
                { label: 'Travellers', value: extractedParams.travellers, required: true },
                { label: 'Budget', value: extractedParams.budget, required: true },
                { label: 'Season', value: extractedParams.season, required: false },
                {
                  label: 'Interests',
                  value: extractedParams.interests?.join(', ') || null,
                  required: false,
                },
              ].map((param, i) => {
                const isSet = param.value !== null;
                return (
                  <div
                    key={i}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                      isSet
                        ? 'bg-emerald-50/20 border-emerald-100 text-emerald-800'
                        : 'bg-white border-slate-100 text-slate-400'
                    }`}
                  >
                    {isSet ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 shrink-0 animate-scale" />
                    ) : (
                      <Circle className="h-4.5 w-4.5 text-slate-300 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold tracking-wide uppercase text-slate-400">
                        {param.label} {param.required && <span className="text-red-400">*</span>}
                      </p>
                      <p className={`text-xs font-semibold truncate ${isSet ? 'text-slate-800' : 'text-slate-400 italic'}`}>
                        {isSet ? String(param.value) : 'Not extracted yet'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Trigger Generate Button */}
          <div className="pt-6 border-t border-slate-100 mt-6 shrink-0 space-y-3">
            {!isReadyToGenerate && (
              <div className="flex gap-2 p-3 bg-amber-50/30 border border-amber-100 text-amber-800 text-[10px] font-semibold rounded-xl leading-relaxed">
                <Info className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <span>
                  Please chat with the AI to supply the remaining required fields (Destination, Duration, Travellers, Budget).
                </span>
              </div>
            )}

            <Button
              className={`w-full h-12 shadow-md gap-2 ${
                isReadyToGenerate
                  ? 'bg-gradient-to-r from-primary to-sky-400 hover:from-primary hover:to-sky-500 ring-2 ring-primary/10 shadow-primary/20'
                  : ''
              }`}
              disabled={!isReadyToGenerate || generateTripMutation.isPending}
              onClick={() => generateTripMutation.mutate()}
            >
              Generate Trip Itinerary <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </section>

        {/* Full-Screen Glassmorphic Generation Overlay */}
        {isGenerating && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-md z-50 flex flex-col items-center justify-center p-8 text-center animate-fade">
            <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-2xl flex flex-col items-center max-w-sm w-full gap-6">
              {/* Spinner */}
              <div className="relative h-14 w-14 flex items-center justify-center">
                <Loader2 className="h-10 w-10 text-primary animate-spin absolute" />
                <Compass className="h-6 w-6 text-primary" />
              </div>
              
              <div className="space-y-1.5">
                <h3 className="text-base font-black text-slate-800">Generating Your Journey</h3>
                <p className="text-xs text-slate-400 font-medium">Please wait while we orchestrate API feeds</p>
              </div>

              {/* Progress step descriptions */}
              <div className="w-full bg-slate-50 border border-slate-100 p-3.5 rounded-2xl flex flex-col items-start gap-1">
                <span className="text-[9px] font-bold text-primary uppercase tracking-widest">
                  CURRENT TASK
                </span>
                <span className="text-xs text-slate-600 font-semibold text-left animate-pulse">
                  {generationSteps[generationStep]}
                </span>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
