// Phone number plus a WhatsApp button (message pre-filled to arrange the
// assessment call), and the booked call time, for the admin View panels.
import { MessageCircle } from "lucide-react";
import { slotLabel, whatsappLink } from "@/lib/assessment";

export function WhatsAppContact({
  name,
  phone,
  assessmentSlot,
}: {
  name: string | null;
  phone: string | null | undefined;
  assessmentSlot?: string | null;
}) {
  const first = (name || "").trim().split(" ")[0] || "there";
  const message = assessmentSlot
    ? `Hi ${first}, this is DGG Academy about your assessment call on ${slotLabel(assessmentSlot)}.`
    : `Hi ${first}, this is DGG Academy. We'd like to schedule a short assessment call with you. What time works for you?`;
  const wa = whatsappLink(phone, message);

  return (
    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold text-slate-500 uppercase text-[10px]">Phone / WhatsApp</p>
          <p className="font-mono font-semibold text-slate-900 text-xs truncate">{phone || "Not added yet"}</p>
        </div>
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold no-underline shrink-0"
          >
            <MessageCircle size={14} /> WhatsApp
          </a>
        )}
      </div>
      <div>
        <p className="font-bold text-slate-500 uppercase text-[10px]">Assessment call</p>
        <p className="font-semibold text-slate-900 text-xs">
          {assessmentSlot ? slotLabel(assessmentSlot) : "Not booked yet"}
        </p>
      </div>
    </div>
  );
}
