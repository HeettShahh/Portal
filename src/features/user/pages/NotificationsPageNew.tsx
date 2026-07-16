import { NotificationCenter } from '../../shared/notifications/NotificationCenter';

export function NotificationsPageNew({ onBack, onNavigate }: { onBack: () => void; onNavigate: (page: string) => void }) {
  return <NotificationCenter onBack={onBack} onNavigate={onNavigate} />;
}
