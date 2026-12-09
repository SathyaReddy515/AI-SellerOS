import React, { useState } from 'react';
import { Sparkles, MessageSquare, X, Send, ShieldCheck, Check, AlertTriangle, FileText } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  citations?: string[];
  proposedFix?: {
    sku: string;
    field: string;
    value: string;
  };
}

export const GroundedAIAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'assistant',
      text: "Hello! I am your AI Seller Assistant. Ask me anything about catalog issues, blocked SKUs, or marketplace rules (e.g., 'Why is SKU NOR-2014 blocked?').",
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: input,
    };

    setMessages((prev) => [...prev, userMsg]);
    const currentQuery = input;
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      let reply: ChatMessage;

      if (currentQuery.toLowerCase().includes('blocked') || currentQuery.toLowerCase().includes('why')) {
        reply = {
          id: `ast-${Date.now()}`,
          sender: 'assistant',
          text: "Product SKU NOR-2014 (Waterproof Trail Jacket) is blocked on Amazon because it is missing mandatory attribute 'Hydrostatic Head Rating (mm)'. Document spec page 2 lists 20,000mm ISO 811 compliance.",
          citations: ['nordic_apparel_spring_2026.xlsx (Page 2)'],
          proposedFix: {
            sku: 'NOR-2014',
            field: 'Hydrostatic Head Rating',
            value: '20,000mm',
          },
        };
      } else if (currentQuery.toLowerCase().includes('fix')) {
        reply = {
          id: `ast-${Date.now()}`,
          sender: 'assistant',
          text: "I have prepared the grounded update for SKU NOR-2014: set 'Hydrostatic Head Rating' to '20,000mm'. Would you like me to apply this update to your catalog?",
          proposedFix: {
            sku: 'NOR-2014',
            field: 'Hydrostatic Head Rating',
            value: '20,000mm',
          },
        };
      } else {
        reply = {
          id: `ast-${Date.now()}`,
          sender: 'assistant',
          text: `Based on your indexed Seller & Marketplace RAG knowledge base, all apparel listings require explicit material composition and brand warranty terms.`,
          citations: ['Amazon US Listing Rules 2026.pdf'],
        };
      }

      setMessages((prev) => [...prev, reply]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 px-4 py-3 bg-gradient-to-r from-ai-purple to-accent text-white rounded-2xl shadow-glow-ai hover:scale-105 transition-all flex items-center space-x-2 font-semibold text-xs border border-white/20"
        >
          <Sparkles className="w-4 h-4 animate-pulse" />
          <span>Ask Seller AI</span>
        </button>
      )}

      {/* Interactive Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-full max-w-sm sm:max-w-md bg-surface border border-border rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[520px]">
          {/* Top Bar */}
          <div className="p-4 border-b border-border bg-surface-elevated flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-ai-purple/20 border border-ai-purple/40 flex items-center justify-center text-ai-purple">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-text-primary">Grounded Seller Assistant</h3>
                <span className="text-[10px] text-emerald-400 font-mono flex items-center">
                  <ShieldCheck className="w-3 h-3 mr-1" /> Active RAG Context
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-text-muted hover:text-text-primary hover:bg-border transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-accent text-white rounded-br-none'
                      : 'bg-surface-elevated border border-border text-text-primary rounded-bl-none'
                  }`}
                >
                  <p>{msg.text}</p>

                  {/* Citations */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-border/40 text-[10px] text-ai-purple font-mono space-y-1">
                      {msg.citations.map((c, i) => (
                        <div key={i} className="flex items-center space-x-1">
                          <FileText className="w-3 h-3 shrink-0" />
                          <span className="truncate">Source: {c}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Proposed Fix Card */}
                  {msg.proposedFix && (
                    <div className="mt-2 p-2.5 rounded-xl bg-ai-purple/10 border border-ai-purple/30 space-y-1.5 text-[11px]">
                      <span className="font-semibold text-ai-purple uppercase text-[9px] block">Proposed Fix</span>
                      <div className="font-mono text-text-primary">
                        Set <span className="font-bold">{msg.proposedFix.field}</span> to{' '}
                        <span className="text-emerald-400 font-bold">{msg.proposedFix.value}</span>
                      </div>
                      <button
                        onClick={() => {
                          setMessages((prev) => [
                            ...prev,
                            {
                              id: `usr-${Date.now()}`,
                              sender: 'assistant',
                              text: `✓ Applied fix to ${msg.proposedFix?.sku}! Attributes updated and verified.`,
                            },
                          ]);
                        }}
                        className="w-full py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-sans font-semibold text-[10px] transition-colors flex items-center justify-center space-x-1"
                      >
                        <Check className="w-3 h-3" />
                        <span>Confirm & Apply Fix</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center space-x-2 text-text-muted text-[11px] font-mono">
                <Sparkles className="w-3.5 h-3.5 text-ai-purple animate-spin" />
                <span>Thinking & querying RAG...</span>
              </div>
            )}
          </div>

          {/* Chat Input Bar */}
          <form onSubmit={handleSend} className="p-3 border-t border-border bg-surface-elevated flex items-center space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask assistant: 'Why is SKU NOR-2014 blocked?'"
              className="flex-1 bg-surface border border-border rounded-xl px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-ai-purple"
            />
            <button
              type="submit"
              className="p-2 bg-accent hover:bg-accent-hover text-white rounded-xl transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
