// Daily Reminder Notification scheduler (Web Notifications + Service Worker)

const LAST_NOTIFIED_DAY_KEY = 'khulna_rush_last_notified_day';

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!isNotificationSupported()) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

export async function showKhulnaNotification(title: string, body: string) {
  if (!isNotificationSupported() || Notification.permission !== 'granted') return false;
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(title, {
          body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: 'khulna-rush-daily',
        });
        return true;
      }
    }
    new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
    });
    return true;
  } catch {
    return false;
  }
}

export function checkDailyReminder(enabled: boolean, reminderHour: number) {
  if (!enabled || !isNotificationSupported() || Notification.permission !== 'granted') return;
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  try {
    const lastDay = localStorage.getItem(LAST_NOTIFIED_DAY_KEY);
    if (lastDay === todayKey) return;
    if (now.getHours() >= reminderHour) {
      localStorage.setItem(LAST_NOTIFIED_DAY_KEY, todayKey);
      void showKhulnaNotification(
        'নেতার দৌড় — আজকের অভিযান!',
        'শিববাড়ি থেকে সুন্দরবন — চোর ধরুন আর খুলনার রাজপথে নতুন রেকর্ড গড়ুন!',
      );
    }
  } catch {
    // Ignore storage issues
  }
}
