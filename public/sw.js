// Service Worker para notificações web do Kiba
const CACHE_NAME = 'kiba-v1';
const urlsToCache = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
];

// Instalar service worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  );
});

// Ativar service worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Interceptar requisições
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Retornar do cache se encontrado, senão buscar na rede
        return response || fetch(event.request);
      })
  );
});

// Manipular notificações push
self.addEventListener('push', (event) => {
  console.log('Push message received:', event);

  let notificationData = {};
  if (event.data) {
    try {
      notificationData = event.data.json();
    } catch (e) {
      notificationData = {
        title: 'Kiba',
        body: event.data.text() || 'Nova notificação',
        icon: '/logo192.png',
        badge: '/logo192.png'
      };
    }
  }

  const options = {
    title: notificationData.title || 'Kiba',
    body: notificationData.body || 'Nova notificação',
    icon: notificationData.icon || '/logo192.png',
    badge: notificationData.badge || '/logo192.png',
    data: notificationData.data || {},
    actions: [
      {
        action: 'view',
        title: 'Ver detalhes'
      },
      {
        action: 'close',
        title: 'Fechar'
      }
    ],
    requireInteraction: false,
    tag: notificationData.tag || 'kiba-notification'
  };

  event.waitUntil(
    self.registration.showNotification(options.title, options)
  );
});

// Manipular clique na notificação
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event);

  event.notification.close();

  if (event.action === 'view' || !event.action) {
    // Abrir ou focar na janela da aplicação
    event.waitUntil(
      clients.matchAll({ type: 'window' }).then((clientList) => {
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if (client.url.includes(location.origin) && 'focus' in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow('/');
        }
      })
    );
  }
});

// Manipular fechamento da notificação
self.addEventListener('notificationclose', (event) => {
  console.log('Notification closed:', event);
}); 