'use client';

import React, { useState } from 'react';
import { AlertCircle, Bot, Loader2, MessageCircleHeart, Send, X } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

const QUICK_CHIPS = [
  { label: 'Eligibility', prompt: 'Am I eligible to donate blood?' },
  { label: 'Preparation', prompt: 'How should I prepare before donating blood?' },
  { label: 'Process', prompt: 'What happens during the blood donation process?' },
  { label: 'Aftercare', prompt: 'What aftercare should I follow after donating?' },
];

export function BloodChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: 'Hello! I am the RoktoSetu AI Assistant. Ask me about donor eligibility, preparation, the donation process, or aftercare.',
    },
  ]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const data = await apiRequest<{ reply: string }>('/chatbot', {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(1).slice(-8),
        }),
      });
      setMessages((prev) => [...prev, { role: 'model', text: data.reply }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text:
            error instanceof Error
              ? error.message
              : 'Sorry, I could not connect to Gemini. Please try again shortly.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-5 sm:right-5">
      {open ? (
        <div className="flex h-[min(520px,calc(100dvh-6rem))] w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl">
          <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-card/15">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">Blood Donation AI</p>
                <p className="text-[11px] opacity-85">Powered by Gemini</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md p-1 hover:bg-card/15"
              aria-label="Close chatbot"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Pinned medical disclaimer */}
          <div className="flex items-center gap-2 border-b bg-amber-500/10 px-3 py-2 text-[11px] font-medium text-amber-800 dark:text-amber-200">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-300" />
            <span>Consult a healthcare professional for personal medical advice.</span>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-muted/30 p-3.5">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-br-sm'
                      : 'bg-card border text-foreground rounded-bl-sm shadow-2xs'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl border bg-card px-3.5 py-2 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  Thinking...
                </div>
              </div>
            )}
          </div>

          <div className="border-t bg-background px-3 py-2">
            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => sendMessage(chip.prompt)}
                  disabled={loading}
                  className="shrink-0 rounded-full border bg-secondary/70 px-2.5 py-1 text-[11px] font-medium text-secondary-foreground hover:bg-secondary transition"
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about eligibility, aftercare..."
                maxLength={1000}
                disabled={loading}
                className="h-9 text-sm"
              />
              <Button
                type="submit"
                size="icon"
                className="h-9 w-9 shrink-0"
                disabled={loading || !input.trim()}
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      ) : (
        <Button
          onClick={() => setOpen(true)}
          size="lg"
          aria-label="Open Donor AI Guide"
          className="h-12 w-12 rounded-full p-0 shadow-lg transition-transform hover:scale-105 sm:h-12 sm:w-auto sm:gap-2 sm:px-5"
        >
          <MessageCircleHeart className="h-5 w-5" />
          <span className="hidden font-semibold sm:inline">Donor AI Guide</span>
        </Button>
      )}
    </div>
  );
}
