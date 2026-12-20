import { Gift, Megaphone, Target, Video, Wallet, type LucideIcon } from "lucide-react";
import { formatDate } from "@/lib/ambassador";
import type { Notification, NotificationType } from "@/services/dtos/ambassador";

const ICONS: Record<NotificationType, LucideIcon> = {
  post: Video,
  target: Target,
  payment: Wallet,
  bonus: Gift,
  campaign: Megaphone,
};

/** Used by the header menu and by Recent activity. */
export function NotificationItem({ item, showUnread }: { item: Notification; showUnread?: boolean }) {
  const Icon = ICONS[item.type];
  return (
    <li className="flex gap-3 py-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-raised text-brand">
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-semibold">
          {item.title}
          {showUnread && !item.read && <span className="ml-2 inline-block size-2 rounded-full bg-brand align-middle"><span className="sr-only">Unread</span></span>}
        </p>
        <p className="text-ink-muted">{item.body}</p>
        <time dateTime={item.createdAt} className="text-[13px] text-ink-muted">{formatDate(item.createdAt)}</time>
      </div>
    </li>
  );
}
