import React, { useState, useRef, useEffect } from 'react';
import { useChatStore, ChatMessage } from '@/store/chat-store';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Trash2, Bot, User, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
export function ChatInterface() {
  const messages = useChatStore(s => s.messages);
  const isTyping = useChatStore(s => s.isTyping);
  const sendMessage = useChatStore(s => s.sendMessage);
  const clearChat = useChatStore(s => s.clearChat);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isTyping]);
  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(input);
    setInput('');
  };
  return (
    <div className="flex flex-col h-full bg-background/50 backdrop-blur-xl">
      <div className="p-4 border-b border-border flex items-center justify-between bg-card/30">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-full bg-orange-500/10 flex items-center justify-center">
            <Sparkles className="size-4 text-orange-500" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight">AI Assistant</h3>
            <p className="text-[10px] text-muted-foreground font-mono uppercase">Context: SCM Engine v1.1</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={clearChat} className="h-8 w-8 text-muted-foreground hover:text-destructive">
          <Trash2 className="size-4" />
        </Button>
      </div>
      <ScrollArea className="flex-1 p-4" viewportRef={scrollRef}>
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={cn(
                  "flex items-start gap-3 max-w-[85%]",
                  msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                )}
              >
                <div className={cn(
                  "size-8 rounded-full flex items-center justify-center shrink-0 border",
                  msg.role === 'user' ? "bg-orange-500 border-orange-600 shadow-orange-500/20" : "bg-card border-border"
                )}>
                  {msg.role === 'user' ? <User className="size-4 text-white" /> : <Bot className="size-4 text-orange-500" />}
                </div>
                <div className={cn(
                  "p-3 rounded-2xl text-sm leading-relaxed",
                  msg.role === 'user' 
                    ? "bg-primary text-primary-foreground rounded-tr-none shadow-sm" 
                    : "bg-muted/50 backdrop-blur-sm border border-border/50 rounded-tl-none font-mono text-[13px]"
                )}>
                  {msg.text.split('\n').map((line, idx) => (
                    <p key={idx} className={idx > 0 ? "mt-2" : ""}>{line}</p>
                  ))}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {isTyping && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="flex items-center gap-2 text-muted-foreground ml-2"
            >
              <div className="flex gap-1">
                <span className="size-1.5 rounded-full bg-orange-500 animate-bounce [animation-delay:-0.3s]" />
                <span className="size-1.5 rounded-full bg-orange-500 animate-bounce [animation-delay:-0.15s]" />
                <span className="size-1.5 rounded-full bg-orange-500 animate-bounce" />
              </div>
              <span className="text-[10px] font-mono uppercase tracking-widest ml-1">Thinking...</span>
            </motion.div>
          )}
        </div>
      </ScrollArea>
      <div className="p-4 bg-card/30 border-t border-border">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about SCM, DDoS, or Radar data..."
            className="bg-secondary/50 border-input h-11 rounded-xl"
          />
          <Button onClick={handleSend} className="bg-orange-500 hover:bg-orange-600 h-11 w-11 p-0 shrink-0 rounded-xl shadow-lg shadow-orange-500/20">
            <Send className="size-5" />
          </Button>
        </div>
        <p className="text-[9px] text-center text-muted-foreground mt-3 uppercase font-bold tracking-widest opacity-60">
          Powered by RadarCausal Inference Knowledge Base
        </p>
      </div>
    </div>
  );
}