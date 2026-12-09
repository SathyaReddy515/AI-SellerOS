import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Sparkles,
  Send,
  X,
  Bot,
  User,
  ChevronDown,
  RotateCcw,
  ExternalLink,
  ShieldCheck,
  ArrowRight,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card';
import {
  langChainBotService,
  ChatMessage,
  SUGGESTED_PROMPT_PILLS
} from '../services/LangChainBotService';

interface SellerOSChatBotProps {
  initiallyOpen?: boolean;
  inlineMode?: boolean;
}

export const SellerOSChatBot: React.FC<SellerOSChatBotProps> = ({
  initiallyOpen = false,
  inlineMode = false
}) => {
  const [isOpen, setIsOpen] = useState(initiallyOpen);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(langChainBotService.getHistory());
  }, []);

  useEffect(() => {
    if (isOpen || inlineMode) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, inlineMode]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputValue;
    if (!text.trim() || isTyping) return;

    setInputValue('');
    setIsTyping(true);

    try {
      await langChainBotService.query(text);
      setMessages(langChainBotService.getHistory());
    } finally {
      setIsTyping(false);
    }
  };

  const handlePromptClick = (prompt: string) => {
    handleSendMessage(prompt);
  };

  const handleResetChat = () => {
    langChainBotService.clearHistory();
    // re-trigger initial greeting
    const freshService = new (langChainBotService.constructor as any)();
    setMessages(freshService.getHistory());
  };

  const renderMessageContent = (text: string) => {
    // Simple markdown-style rendering for bold, bullet points, and code
    const lines = text.split('\n');
    return (
      <div className="space-y-1.5 text-xs leading-relaxed">
        {lines.map((line, idx) => {
          if (line.startsWith('- ') || line.startsWith('• ')) {
            return (
              <div key={idx} className="flex items-start space-x-2 pl-1">
                <span className="text-accent mt-1">•</span>
                <span dangerouslySetInnerHTML={{ __html: formatInline(line.substring(2)) }} />
              </div>
            );
          }
          if (/^\d+\.\s/.test(line)) {
            const num = line.match(/^(\d+\.)\s/)?.[1] || '';
            const content = line.replace(/^\d+\.\s/, '');
            return (
              <div key={idx} className="flex items-start space-x-2 pl-1">
                <span className="text-accent font-bold font-mono text-[11px]">{num}</span>
                <span dangerouslySetInnerHTML={{ __html: formatInline(content) }} />
              </div>
            );
          }
          if (line.trim() === '') {
            return <div key={idx} className="h-1" />;
          }
          return <p key={idx} dangerouslySetInnerHTML={{ __html: formatInline(line) }} />;
        })}
      </div>
    );
  };

  const formatInline = (str: string) => {
    return str
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code class="bg-accent/10 text-accent font-mono px-1 py-0.5 rounded text-[11px]">$1</code>');
  };

  const chatBody = (
    <div className="flex flex-col h-full bg-surface">
      {/* Header */}
      <div className="px-4 py-3 bg-surface-elevated border-b border-border flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-accent to-sky-400 flex items-center justify-center text-white shadow-glow-ai">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-bold text-xs text-text-primary">SellerOS AI Assistant</span>
              <Badge variant="premium" className="text-[9px] py-0 px-1.5 font-mono">
                LangChain RAG
              </Badge>
            </div>
            <span className="text-[10px] text-text-muted flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              <span>Grounded Knowledge Base Active</span>
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={handleResetChat}
            title="Reset Conversation"
            className="p-1.5 rounded-md hover:bg-border/60 text-text-muted hover:text-text-primary transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {!inlineMode && (
            <>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                title={isExpanded ? "Collapse" : "Expand"}
                className="p-1.5 rounded-md hover:bg-border/60 text-text-muted hover:text-text-primary transition-colors"
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close Chat"
                className="p-1.5 rounded-md hover:bg-border/60 text-text-muted hover:text-text-primary transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Suggested Questions Top Bar */}
      <div className="px-3 py-2 bg-accent/5 border-b border-accent/15 overflow-x-auto flex items-center space-x-2 no-scrollbar">
        <span className="text-[10px] text-accent font-bold uppercase tracking-wider shrink-0 flex items-center gap-1">
          <Bot className="w-3 h-3" />
          Suggestions:
        </span>
        {SUGGESTED_PROMPT_PILLS.slice(0, 3).map((prompt, i) => (
          <button
            key={i}
            onClick={() => handlePromptClick(prompt)}
            className="text-[11px] text-text-secondary hover:text-accent bg-surface hover:bg-accent/10 border border-border hover:border-accent/40 rounded-full px-2.5 py-1 whitespace-nowrap transition-all shadow-xs"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Message History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-full`}
            >
              <div className="flex items-end space-x-2 max-w-[92%] sm:max-w-[85%]">
                {!isUser && (
                  <div className="w-6 h-6 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center text-accent shrink-0 mb-1">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`rounded-2xl px-3.5 py-2.5 shadow-xs ${
                    isUser
                      ? 'bg-accent text-white rounded-br-xs'
                      : 'bg-surface-elevated border border-border text-text-primary rounded-bl-xs'
                  }`}
                >
                  {renderMessageContent(msg.text)}

                  {/* Badges */}
                  {msg.badges && msg.badges.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2.5 pt-2 border-t border-border/60">
                      {msg.badges.map((b, bi) => (
                        <Badge key={bi} variant="outline" className="text-[9px] py-0 px-1.5 bg-surface/50 font-mono">
                          {b}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
                {isUser && (
                  <div className="w-6 h-6 rounded-full bg-surface-elevated border border-border flex items-center justify-center text-text-secondary shrink-0 mb-1">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>

              {/* Follow-up question chips */}
              {!isUser && msg.suggestedQuestions && msg.suggestedQuestions.length > 0 && (
                <div className="mt-2.5 pl-8 flex flex-wrap gap-1.5">
                  {msg.suggestedQuestions.map((q, qi) => (
                    <button
                      key={qi}
                      onClick={() => handlePromptClick(q)}
                      className="text-[10px] text-accent font-medium bg-accent/5 hover:bg-accent/15 border border-accent/20 rounded-md px-2 py-1 transition-all flex items-center gap-1"
                    >
                      <span>{q}</span>
                      <ArrowRight className="w-2.5 h-2.5 opacity-60" />
                    </button>
                  ))}
                </div>
              )}

              <span className="text-[9px] text-text-muted mt-1 px-8">
                {msg.timestamp}
              </span>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center space-x-2 pl-2">
            <div className="w-6 h-6 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center text-accent">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
            </div>
            <div className="bg-surface-elevated border border-border rounded-xl px-3 py-2 text-xs text-text-muted flex items-center space-x-1.5">
              <span>LangChain Agent reasoning...</span>
              <span className="inline-block w-1 h-1 bg-accent rounded-full animate-bounce" />
              <span className="inline-block w-1 h-1 bg-accent rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="inline-block w-1 h-1 bg-accent rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div className="p-3 bg-surface-elevated border-t border-border">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about AI SellerOS, carrier dimensional weight, marketplaces..."
            className="flex-1 bg-surface border border-border rounded-xl px-3.5 py-2 text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent"
          />
          <Button
            type="submit"
            size="sm"
            variant="glow"
            disabled={!inputValue.trim() || isTyping}
            className="px-3"
          >
            <Send className="w-3.5 h-3.5" />
          </Button>
        </form>
        <div className="mt-1.5 flex items-center justify-between text-[10px] text-text-muted px-1">
          <span>Powered by LangChain & pgvector Grounding</span>
          <span>Zero Hallucinations</span>
        </div>
      </div>
    </div>
  );

  if (inlineMode) {
    return (
      <div className="rounded-2xl border border-border shadow-lg overflow-hidden h-[540px]">
        {chatBody}
      </div>
    );
  }

  return (
    <>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center space-x-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-accent to-sky-500 text-white shadow-glow-ai hover:scale-105 active:scale-95 transition-all group"
        >
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          </div>
          <span className="text-xs font-bold tracking-tight">Ask AI Guide</span>
          <Badge className="bg-white text-accent hover:bg-white text-[10px] py-0 px-1.5 font-bold">
            LangChain
          </Badge>
        </button>
      )}

      {/* Floating Chat Modal */}
      {isOpen && (
        <div
          className={`fixed z-50 transition-all shadow-2xl rounded-2xl border border-border overflow-hidden bg-surface ${
            isExpanded
              ? 'inset-4 sm:inset-10'
              : 'bottom-4 right-4 sm:bottom-6 sm:right-6 w-[92vw] sm:w-[420px] h-[580px]'
          }`}
        >
          {chatBody}
        </div>
      )}
    </>
  );
};
