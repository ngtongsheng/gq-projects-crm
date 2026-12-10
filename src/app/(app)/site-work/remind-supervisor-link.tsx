import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { whatsAppChatLink } from "@/lib/domain/installer";
import { whatsAppLink } from "@/lib/domain/site-log";
import {
  missedLogReminderText,
  type SupervisorReminder,
} from "@/lib/domain/site-reminders";
import type { Translate } from "@/lib/i18n/translate";

/**
 * Opens WhatsApp with the missing-log reminder ready; nothing is sent by the app. With no number
 * saved in the reminder settings, WhatsApp asks which chat to use.
 */
export function RemindSupervisorLink({
  name,
  reminder,
  days,
  t,
}: {
  name: string;
  reminder: SupervisorReminder;
  days: string[];
  t: Translate;
}) {
  const text = missedLogReminderText(name, reminder.language, days);
  const chat = whatsAppChatLink(reminder.whatsapp);
  return (
    <Button asChild size="sm" variant="outline">
      <a
        href={
          chat
            ? `${chat}?text=${encodeURIComponent(text)}`
            : whatsAppLink(null, text)
        }
        target="_blank"
        rel="noopener noreferrer"
      >
        <MessageCircle />
        {t("Remind")}
      </a>
    </Button>
  );
}
