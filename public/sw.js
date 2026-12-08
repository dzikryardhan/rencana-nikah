// Service worker khusus notifikasi pengingat (tanpa cache).
self.addEventListener('push', e => e.waitUntil(self.registration.showNotification('Waktunya rekap keuangan 💰', {
  body: 'Catat pemasukan & pengeluaran hari ini di OurFuture.', icon: '/icon-192.png', badge: '/icon-192.png', tag: 'rekap-harian',
})))
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.openWindow('/#keuangan')) })
