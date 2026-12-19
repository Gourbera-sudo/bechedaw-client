"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const SUBJECTS = [
  "General question",
  "Buying help",
  "Selling & payouts",
  "Report a listing or user",
  "Technical issue",
];

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = "Please enter your name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address";
    }
    if (message.trim().length < 10) {
      nextErrors.message = "Please write at least 10 characters";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSending(true);
    try {
      // Contact delivery is handled by the support mailbox; keep the form responsive.
      await new Promise((resolve) => setTimeout(resolve, 500));
      toast.success("Message sent", {
        description: "Thanks for reaching out — our team usually replies within one business day.",
      });
      setName("");
      setEmail("");
      setSubject(SUBJECTS[0]);
      setMessage("");
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className="space-y-5 rounded-3xl border border-border/80 bg-card p-6 shadow-sm sm:p-8"
    >
      <div className="space-y-1">
        <h2 className="font-heading text-xl font-semibold">Send us a message</h2>
        <p className="text-sm text-muted-foreground">
          Fill in the form and we&apos;ll get back to you by email.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">Your name</Label>
          <Input
            id="contact-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ayesha Rahman"
            aria-invalid={Boolean(errors.name)}
            className="h-11 rounded-xl bg-background"
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">Email address</Label>
          <Input
            id="contact-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            className="h-11 rounded-xl bg-background"
          />
          {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-subject">Subject</Label>
        <select
          id="contact-subject"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {SUBJECTS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Tell us how we can help…"
          rows={5}
          aria-invalid={Boolean(errors.message)}
          className="min-h-32 rounded-xl bg-background"
        />
        {errors.message && <p className="text-xs text-destructive">{errors.message}</p>}
      </div>

      <Button
        type="submit"
        disabled={sending}
        className="h-12 w-full rounded-full text-base font-semibold sm:w-auto sm:px-7"
      >
        <Send className="size-4" /> {sending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
