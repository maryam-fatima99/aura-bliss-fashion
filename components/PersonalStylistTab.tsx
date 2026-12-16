"use client";

import React, { useRef, useState } from "react";
import {
  ImagePlus,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { compressImageFile } from "@/lib/image-utils";
import type { StylistMessage, WardrobeItem } from "@/lib/types";

interface PersonalStylistTabProps {
  wardrobe: WardrobeItem[];
}

const QUICK_PROMPTS = [
  "What should I wear to a university presentation?",
  "How do I style my beige blazer for dinner?",
  "Build a traditional fusion look from my wardrobe.",
  "Which colors in my wardrobe work best for a wedding guest?",
];

export default function PersonalStylistTab({ wardrobe }: PersonalStylistTabProps) {
  const [messages, setMessages] = useState<StylistMessage[]>([
    {
      id: "welcome-1",
      role: "assistant",
      content:
        "Welcome to the Aura Bliss Private Salon. Ask me anything about dressing for an occasion, pairing your existing garments, or attach an outfit photo for an instant atelier critique.",
      actionableTips: [
        "Reference any piece in your Smart Wardrobe by name or color.",
        "Attach a mirror photo for instant silhouette, color, and accessory feedback.",
      ],
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const fileRef = useRef<HTMLInputElement | null>(null);

  async function handleAttachPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const compressed = await compressImageFile(file, 1100, 400 * 1024);
    setAttachedImage(compressed.dataUrl);
  }

  async function sendPrompt(textOverride?: string) {
    const text = (textOverride ?? input).trim();
    if (!text && !attachedImage) return;

    const userMsg: StylistMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text || "Please critique this outfit photo and suggest styling refinements.",
      imageDataUrl: attachedImage || undefined,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    const imageToSend = attachedImage;
    setAttachedImage(null);
    setIsSending(true);

    try {
      const res = await fetch("/api/aura-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "stylist-chat",
          message: userMsg.content,
          imageDataUrl: imageToSend || undefined,
          wardrobe,
          history: nextHistory.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = await res.json();

      const assistantMsg: StylistMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content:
          data.reply ||
          "Lean into balanced proportions and warm rose-gold accents to unify your look.",
        recommendedPieceNames: Array.isArray(data.recommendedPieceNames)
          ? data.recommendedPieceNames
          : [],
        actionableTips: Array.isArray(data.actionableTips) ? data.actionableTips : [],
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Sidebar: Wardrobe Context & Quick Prompts */}
      <div className="space-y-5 lg:col-span-4">
        <div className="rounded-3xl border border-[#E8E1D7] bg-white p-5 shadow-sm">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#B76E79]/10 px-3 py-1 text-xs font-medium text-[#B76E79]">
            <Sparkles className="h-3.5 w-3.5" />
            AI PERSONAL STYLIST
          </div>
          <h2 className="mt-2 font-editorial text-2xl font-semibold text-[#18181B]">
            Maryam&apos;s Styling Salon
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
            Your stylist is automatically aware of the{" "}
            <span className="font-semibold text-[#18181B]">{wardrobe.length} pieces</span> in your
            Smart Wardrobe and supports photo critiques.
          </p>

          <div className="mt-4 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
              Suggested Questions
            </p>
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isSending}
                onClick={() => sendPrompt(prompt)}
                className="block w-full rounded-2xl border border-[#E8E1D7] bg-[#FAF8F5] px-3.5 py-2.5 text-left text-xs font-medium text-[#18181B] transition hover:border-[#B76E79] hover:bg-white cursor-pointer"
              >
                &ldquo;{prompt}&rdquo;
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[#E8E1D7] bg-white p-5 shadow-sm">
          <h3 className="font-editorial text-lg font-semibold text-[#18181B]">
            Active Wardrobe Context ({wardrobe.length})
          </h3>
          {wardrobe.length === 0 ? (
            <p className="mt-2 text-xs text-[#71717A]">
              Load sample wardrobe or upload items so the stylist can reference your exact pieces.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {wardrobe.slice(0, 12).map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E1D7] bg-[#FAF8F5] px-2.5 py-1 text-[11px] text-[#3F3F46]"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.primaryHex }}
                  />
                  {item.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Chat Window */}
      <div className="flex h-[640px] flex-col rounded-3xl border border-[#E8E1D7] bg-white shadow-sm lg:col-span-8">
        <div className="flex items-center justify-between border-b border-[#F1ECE4] px-6 py-4">
          <div>
            <h3 className="font-editorial text-xl font-semibold text-[#18181B]">
              Editorial Stylist Consultation
            </h3>
            <p className="text-xs text-[#71717A]">
              Text advice + instant outfit photo critique
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMessages((prev) => prev.slice(0, 1))}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8E1D7] px-3 py-1 text-xs text-[#52525B] hover:bg-[#FAF8F5] cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Chat
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-3xl px-4 py-3.5 text-sm ${
                  msg.role === "user"
                    ? "bg-[#18181B] text-white"
                    : "border border-[#E8E1D7] bg-[#FAF8F5] text-[#18181B]"
                }`}
              >
                {msg.imageDataUrl && (
                  <img
                    src={msg.imageDataUrl}
                    alt="Outfit attachment"
                    className="mb-2.5 max-h-52 rounded-2xl object-contain"
                  />
                )}
                <p className="leading-relaxed">{msg.content}</p>

                {msg.recommendedPieceNames && msg.recommendedPieceNames.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {msg.recommendedPieceNames.map((name) => (
                      <span
                        key={name}
                        className="rounded-full bg-[#B76E79]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#8F4D57]"
                      >
                        Wardrobe Match: {name}
                      </span>
                    ))}
                  </div>
                )}

                {msg.actionableTips && msg.actionableTips.length > 0 && (
                  <ul className="mt-3 space-y-1 border-t border-[#E8E1D7] pt-2.5 text-xs text-[#52525B]">
                    {msg.actionableTips.map((tip, i) => (
                      <li key={i}>• {tip}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}

          {isSending && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E8E1D7] bg-[#FAF8F5] px-4 py-2 text-xs text-[#52525B]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#B76E79]" />
                Aura Stylist is curating your advice...
              </div>
            </div>
          )}
        </div>

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt();
          }}
          className="border-t border-[#F1ECE4] p-4"
        >
          {attachedImage && (
            <div className="mb-3 inline-flex items-center gap-2 rounded-2xl border border-[#B76E79]/40 bg-[#FAF8F5] p-2">
              <img
                src={attachedImage}
                alt="Attached outfit"
                className="h-14 w-14 rounded-xl object-cover"
              />
              <span className="text-xs font-medium text-[#18181B]">
                Compressed photo ready for AI critique
              </span>
              <button
                type="button"
                onClick={() => setAttachedImage(null)}
                className="rounded-full p-1 text-[#52525B] hover:bg-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAttachPhoto}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              title="Attach outfit photo"
              className="rounded-full border border-[#E8E1D7] bg-[#FAF8F5] p-2.5 text-[#52525B] transition hover:border-[#B76E79] hover:text-[#B76E79] cursor-pointer"
            >
              <ImagePlus className="h-5 w-5" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about an occasion, garment pairing, or attach an outfit photo..."
              className="flex-1 rounded-full border border-[#E8E1D7] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#18181B] focus:border-[#B76E79] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSending || (!input.trim() && !attachedImage)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#18181B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#B76E79] disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              Ask
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
