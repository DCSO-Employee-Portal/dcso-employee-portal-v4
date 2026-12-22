// DCSO Employee Portal — Build 170
const PORTAL_URL = 'https://dcso-employee-portal.github.io/dcso-employee-portal-v4/index.html';
function notificationPage(title) {
  const t = String(title || '').toLowerCase();
  if (/\bdcso fleet\b/.test(t)) return 'fleetManagement';
  if (/\bdcso equipment\b/.test(t)) return 'equipmentSupply';
  if (/timesheet/.test(t)) return 'timesheets';
  if (/training/.test(t)) return 'training';
  if (/announcement/.test(t)) return 'announcements';
  if (/leave|overtime/.test(t)) return 'inbox';
  return 'inbox';
}
const routes = ['fleetManagement','equipmentSupply','timesheets','training','announcements','inbox'];
// Register before Firebase imports so its default click handler cannot override routing.
self.addEventListener('notificationclick', event => {
  event.stopImmediatePropagation();
  const data = event.notification.data || {};
  const page = routes.includes(data.page) ? data.page : notificationPage(data.FCM_MSG?.notification?.title || event.notification.title);
  event.notification.close();
  event.waitUntil((async () => {
    const target = new URL(PORTAL_URL); target.searchParams.set('notification',page);
    const windows = await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for (const client of windows) {
      const url = new URL(client.url);
      if (url.origin === target.origin && ['/dcso-employee-portal-v4/','/dcso-employee-portal-v4/index.html'].includes(url.pathname)) {
        try { await client.focus(); client.postMessage({type:'DCSO_NOTIFICATION_OPEN',page}); return; } catch (_) {}
      }
    }
    await self.clients.openWindow(target.href);
  })());
});
importScripts('https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js');
firebase.initializeApp({
  apiKey: "AIzaSyBs2UCLz6dl0kA40PYEhVUG99o1mcOMZns",
  authDomain: "dcso-employee-portal.firebaseapp.com",
  projectId: "dcso-employee-portal",
  storageBucket: "dcso-employee-portal.firebasestorage.app",
  messagingSenderId: "728564434593",
  appId: "1:728564434593:web:d71e230301450b919412e0"
});
const messaging = firebase.messaging();
self.addEventListener('install', event => { event.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', event => { event.waitUntil(self.clients.claim()); });
messaging.onBackgroundMessage(payload => {
  if (payload.notification) return;
  return self.registration.showNotification('DCSO Employee Portal', {
    body:'You have an item requiring your attention. Open the Employee Portal to review.',
    icon:'./icon-512.png', badge:'./icon-512.png',
    data:{page:notificationPage(payload.data?.title)}
  });
});
