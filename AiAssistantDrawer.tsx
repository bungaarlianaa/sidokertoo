import { useState } from 'react';
import { MessageSquareText, Send, X, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { askAiAssistant } from '../lib/api';
import type { AiChatMessage } from '../types';

interface AiAssistantDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SUGGESTED_QUESTIONS = [
  'Bagaimana rute menuju Makam Aulia Sono dari Tol Sidoarjo?',
  'Apa perbedaan Desa Sidokerto Sidoarjo dengan Sidokerto Jombang?',
  'Berapa jumlah dusun, RW, dan RT di Desa Sidokerto?',
  'Siapa tokoh ulama yang dimakamkan di Makam Aulia Sono?',
];

export function AiAssistantDrawer({ open, onOpenChange }: AiAssistantDrawerProps) {
  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Selamat datang di Layanan Asisten Digital Desa Sidokerto, Kecamatan Buduran, Kabupaten Sidoarjo. Silakan tanyakan rute ziarah Kompleks Makam Aulia Sono, sejarah KH. Muhayyin, data statistik wilayah, maupun jam layanan Kantor Desa kapan saja.',
      timestamp: 'Siap membantu 24 jam',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMessage: AiChatMessage = {
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const historyPayload = nextMessages.slice(1, -1).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const res = await askAiAssistant(trimmed, historyPayload);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.answer,
          timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghubungi Asisten AI.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence mode="wait">
      {!open ? (
        <motion.div
          key="ai-trigger"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-5 right-5 z-40"
        >
          <button
            type="button"
            onClick={() => onOpenChange(true)}
            className="inline-flex items-center gap-2.5 px-4 py-3 rounded-lg bg-[#1B3B2B] text-[#FAF8F4] text-sm font-semibold shadow-lg hover:bg-[#142D20] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B3B2B]"
          >
            <MessageSquareText className="w-4 h-4" />
            <span className="whitespace-nowrap">Tanya Asisten Desa</span>
          </button>
        </motion.div>
      ) : (
        <motion.aside
          key="ai-drawer"
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.97 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          aria-label="Asisten Digital Desa Sidokerto"
          className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-md bg-white border border-stone-200 rounded-xl shadow-2xl flex flex-col max-h-[80vh]"
        >
          <div className="px-5 py-4 bg-[#142E22] text-white rounded-t-xl flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Asisten Informasi &amp; Ziarah Sidokerto
              </h2>
              <p className="text-xs text-[#C8D8CE] mt-0.5">
                Kec. Buduran, Kab. Sidoarjo · Asisten AI 24 Jam
              </p>
            </div>
            <button
              type="button"
              aria-label="Tutup asisten"
              onClick={() => onOpenChange(false)}
              className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#C8D8CE] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F7F8F6]">
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#1B3B2B] text-white'
                      : 'bg-white text-[#181A18] border border-stone-200 shadow-xs'
                  }`}
                >
                  {msg.content}
                </div>
                <span className="text-[11px] text-stone-500 mt-1 px-1">
                  {msg.role === 'user' ? 'Anda' : 'Asisten AI Desa'} · {msg.timestamp}
                </span>
              </motion.div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-stone-600 px-2 py-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1B3B2B]" />
                <span>Asisten AI sedang memproses pertanyaan...</span>
              </div>
            )}

            {error && (
              <div className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                {error}
              </div>
            )}

            {messages.length <= 2 && !loading && (
              <div className="pt-2 border-t border-stone-200 space-y-2">
                <p className="text-xs font-medium text-stone-500">Pertanyaan cepat:</p>
                <div className="flex flex-col gap-1.5">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendQuestion(q)}
                      className="text-left text-xs text-[#1B3B2B] bg-white hover:bg-[#EDF3EF] border border-stone-200 rounded-md px-3 py-2 transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="p-3 border-t border-stone-200 bg-white rounded-b-xl flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya rute ziarah, statistik, layanan..."
              className="flex-1 text-sm bg-[#F7F8F6] border border-stone-300 rounded-md px-3 py-2 text-[#181A18] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Kirim pertanyaan"
              className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-[#1B3B2B] text-white hover:bg-[#142D20] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
