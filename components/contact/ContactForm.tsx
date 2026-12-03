"use client";

import { useState } from "react";
import { CONTACT } from "@/lib/constants";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

const SUBJECT_LABELS: Record<string, string> = {
  order: "Order help",
  safety: "Safety question",
  wholesale: "Schools & wholesale",
  other: "Something else",
};

export function ContactForm() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ to: CONTACT.email, subject: "", body: "" });

  return (
    <>
      <form
        className="space-y-4 rounded-[1.75rem] bg-gradient-to-br from-[#E85D8C] via-[#FF8A3D] to-[#FFE566] p-[3px] shadow-[0_0_28px_rgba(232,93,140,0.45)]"
        onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const data = new FormData(form);
          const name = String(data.get("name") || "").trim();
          const email = String(data.get("email") || "").trim();
          const subjectKey = String(data.get("subject") || "other");
          const subjectLabel = SUBJECT_LABELS[subjectKey] || subjectKey;
          const message = String(data.get("message") || "").trim();
          const subject = `${subjectLabel} from ${name}`;
          const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
          const mailto = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
          setDraft({ to: CONTACT.email, subject, body });
          setOpen(true);
          window.location.href = mailto;
        }}
      >
        <div className="space-y-4 rounded-[1.6rem] bg-white p-6 sm:p-8">
          <h2 className="heading-glow font-display text-2xl font-extrabold text-[#E85D8C]">Send us a message</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Name" name="name" required placeholder="Your name" />
            <Input label="Email" name="email" type="email" required placeholder="Your email" />
          </div>
          <Select label="Subject" name="subject" defaultValue="order">
            <option value="order">Order help</option>
            <option value="safety">Safety question</option>
            <option value="wholesale">Schools & wholesale</option>
            <option value="other">Something else</option>
          </Select>
          <Textarea
            label="Your note"
            name="message"
            required
            placeholder="How can we help?"
            className="min-h-[160px] border-2 border-[#E85D8C] bg-gradient-to-br from-coral-50 via-sun-50 to-white shadow-[0_0_18px_rgba(255,193,7,0.35)] focus:ring-[#E85D8C]/30"
          />
          <Button type="submit" size="lg" variant="buy">
            Send message
          </Button>
        </div>
      </form>
      <Modal open={open} onClose={() => setOpen(false)} title="Message ready">
        <div className="rounded-2xl bg-gradient-to-r from-coral-50 via-sun-50 to-amber-50 p-4 ring-2 ring-coral-200">
          <p className="text-sm leading-relaxed text-ink-700">
            Your email app should open with this message addressed to Toy Bloom. If it does not,
            copy the details below and send them to {draft.to}.
          </p>
          <div className="mt-3 space-y-1 text-sm text-ink-800">
            <p>
              <span className="font-extrabold">To:</span> {draft.to}
            </p>
            <p>
              <span className="font-extrabold">Subject:</span> {draft.subject}
            </p>
            <pre className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-white/80 p-3 text-sm text-ink-700">
              {draft.body}
            </pre>
          </div>
        </div>
        <Button className="mt-5" variant="buy" onClick={() => setOpen(false)}>
          Close
        </Button>
      </Modal>
    </>
  );
}
