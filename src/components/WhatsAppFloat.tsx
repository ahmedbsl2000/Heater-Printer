"use client";
import { MessageCircle } from "lucide-react";
import { waLink } from "@/lib/utils";

export function WhatsAppFloat({ phone, message }: { phone: string; message: string }) {
  return (
    <a
      href={waLink(phone, message)}
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-5 left-5 z-50 inline-flex items-center gap-2 rounded-full bg-green-500 px-4 py-3 text-white font-semibold shadow-lg hover:bg-green-600 transition hover:scale-105 no-print"
      aria-label="WhatsApp"
    >
      <MessageCircle size={22} />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
