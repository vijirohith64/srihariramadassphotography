"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function ContactForm({
  contactEmail = "srihari.r.research@gmail.com",
}: {
  contactEmail?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [gmailLink, setGmailLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      }).catch(() => null);

      const finalSubject = subject.trim() || `Studio Inquiry from ${name.trim()}`;
      const finalBody = `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`;
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        contactEmail
      )}&su=${encodeURIComponent(finalSubject)}&body=${encodeURIComponent(
        finalBody
      )}`;

      setGmailLink(gmailUrl);
      setSubmitted(true);
      window.location.assign(gmailUrl);
    } catch {
      setError("Unable to open Gmail compose. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="border border-[#292929] bg-[#121212] p-10 text-center space-y-4">
        <CheckCircle2 className="mx-auto h-8 w-8 text-white" />
        <h3 className="font-serif text-2xl text-white">Redirecting to Gmail</h3>
        <p className="text-sm text-[#A0A0A0]">
          Opening Gmail compose addressed to {contactEmail}.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {gmailLink && (
            <a
              href={gmailLink}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-white bg-white px-5 py-2 text-xs font-medium uppercase tracking-[0.18em] text-[#080808] hover:bg-transparent hover:text-white transition-colors"
            >
              Open Gmail Compose
            </a>
          )}
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="border border-[#292929] px-5 py-2 text-xs uppercase tracking-[0.18em] text-white hover:border-white"
          >
            Send Another Message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#292929] bg-[#121212] p-8 space-y-6"
    >
      {error && (
        <div className="border border-red-900/60 bg-red-950/30 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-xs uppercase tracking-[0.18em] text-[#A0A0A0]">
            Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full border border-[#292929] bg-[#080808] px-4 py-3 text-sm text-white placeholder:text-[#686868] focus:border-white focus:outline-none"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-xs uppercase tracking-[0.18em] text-[#A0A0A0]">
            Email *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full border border-[#292929] bg-[#080808] px-4 py-3 text-sm text-white placeholder:text-[#686868] focus:border-white focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-xs uppercase tracking-[0.18em] text-[#A0A0A0]">
          Subject
        </label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Exhibition inquiry, editorial assignment, or note"
          className="w-full border border-[#292929] bg-[#080808] px-4 py-3 text-sm text-white placeholder:text-[#686868] focus:border-white focus:outline-none"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-xs uppercase tracking-[0.18em] text-[#A0A0A0]">
          Message *
        </label>
        <textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your message..."
          className="w-full border border-[#292929] bg-[#080808] px-4 py-3 text-sm text-white placeholder:text-[#686868] focus:border-white focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 border border-white bg-white px-7 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#080808] transition-colors hover:bg-transparent hover:text-white disabled:opacity-50"
      >
        <Send className="h-3.5 w-3.5" />
        <span>{submitting ? "Redirecting to Gmail..." : "Send via Gmail"}</span>
      </button>
    </form>
  );
}
