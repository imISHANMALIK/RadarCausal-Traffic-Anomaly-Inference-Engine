import { create } from 'zustand';
export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}
interface ChatState {
  messages: ChatMessage[];
  isOpen: boolean;
  isTyping: boolean;
  sendMessage: (text: string) => void;
  setIsOpen: (open: boolean) => void;
  clearChat: () => void;
}
const KNOWLEDGE_BASE: Record<string, string> = {
  'synthetic control': "Synthetic Control Method (SCM) constructs a counterfactual version of a target region using a weighted combination of 'donors'. This 'digital twin' represents what would have happened without the intervention.",
  'scm': "SCM is a statistical method used to evaluate the effect of an intervention (like a network outage) in comparative case studies. It uses Bayesian Structural Time Series (BSTS) to handle seasonal traffic patterns.",
  'ddos': "To analyze DDoS impacts, look for abrupt traffic spikes that deviate from the Synthetic Baseline. Use donors from similar network tiers but different geographic regions to ensure they aren't affected by the same attack vector.",
  'radar': "Cloudflare Radar data is available via GraphQL. Our 'Python Export' tool generates code that utilizes these data structures, allowing you to run localized CausalImpact models in your own environment.",
  'outage': "An outage is identified when the 'Observed' traffic falls significantly below the 'Synthetic' projection. The 'Inference Engine' calculates the total volume of lost traffic (bits/s) during this divergence.",
  'help': "I can help with questions about: \n1. Synthetic Control (SCM/BSTS)\n2. DDoS Analysis tips\n3. Cloudflare Radar data integration\n4. How to interpret our charts.",
};
export const useChatStore = create<ChatState>((set, get) => ({
  messages: [
    {
      role: 'assistant',
      text: "Hello! I'm the RadarCausal AI Assistant. I can help you understand Causal Inference, Synthetic Control Methods, and how to quantify network anomalies. What can I help you with today?"
    }
  ],
  isOpen: false,
  isTyping: false,
  setIsOpen: (open) => set({ isOpen: open }),
  clearChat: () => set({
    messages: [{ role: 'assistant', text: "Chat history cleared. How can I help you?" }]
  }),
  sendMessage: (text) => {
    const userMsg: ChatMessage = { role: 'user', text };
    set((state) => ({ 
      messages: [...state.messages, userMsg],
      isTyping: true 
    }));
    // Simulate AI thinking
    setTimeout(() => {
      const lowerText = text.toLowerCase();
      let response = "That's an interesting question about network analytics! For specific insights on that, I recommend adjusting the Donor Pool or checking our Methodology page. Try asking about 'Synthetic Control' or 'DDoS Analysis'.";
      for (const [key, value] of Object.entries(KNOWLEDGE_BASE)) {
        if (lowerText.includes(key)) {
          response = value;
          break;
        }
      }
      const assistantMsg: ChatMessage = { role: 'assistant', text: response };
      set((state) => ({
        messages: [...state.messages, assistantMsg],
        isTyping: false
      }));
    }, 1000);
  }
}));