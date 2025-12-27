import React from 'react';
import { MessageCircle, X, Sparkles } from 'lucide-react';
import { useChatStore } from '@/store/chat-store';
import { ChatInterface } from './ChatInterface';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { motion, AnimatePresence } from 'framer-motion';
export function AIChatbot() {
  const isOpen = useChatStore(s => s.isOpen);
  const setIsOpen = useChatStore(s => s.setIsOpen);
  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {!isOpen && (
            <motion.div
              initial={{ scale: 0, opacity: 0, rotate: -45 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0, opacity: 0, rotate: 45 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Button
                onClick={() => setIsOpen(true)}
                size="icon"
                className="size-14 rounded-full bg-orange-500 hover:bg-orange-600 shadow-xl shadow-orange-500/40 border-2 border-white/20 relative group"
              >
                <div className="absolute inset-0 rounded-full bg-orange-500 animate-ping opacity-20 group-hover:opacity-40" />
                <MessageCircle className="size-6 text-white" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="p-0 sm:max-w-md border-l border-border bg-background shadow-2xl flex flex-col">
          <div className="hidden">
            <SheetHeader>
              <SheetTitle>Ask RadarCausal AI</SheetTitle>
            </SheetHeader>
          </div>
          <ChatInterface />
        </SheetContent>
      </Sheet>
    </>
  );
}