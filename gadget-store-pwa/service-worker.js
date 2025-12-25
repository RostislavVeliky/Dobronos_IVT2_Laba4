// Service Worker для PWA-приложения Gadget Store
const CACHE_NAME = 'gadget-store-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/products.html',
    '/product.html',
    '/cart.html',
    '/checkout.html',
    '/coming-soon.html',
    '/contacts.html',
    '/team.html',
    '/css/main.css',
    '/css/bem-blocks.css',
    '/js/main.js',
    '/img/logo.png',
    '/manifest.json'
];

// Установка Service Worker
self.addEventListener('install', function(event) {
    console.log('Service Worker: Установка...');

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(function(cache) {
                console.log('Service Worker: Кеширование файлов');
                return cache.addAll(urlsToCache);
            })
            .then(function() {
                console.log('Service Worker: Установлен успешно');
                return self.skipWaiting();
            })
    );
});

// Активация Service Worker
self.addEventListener('activate', function(event) {
    console.log('Service Worker: Активация...');

    event.waitUntil(
        caches.keys().then(function(cacheNames) {
            return Promise.all(
                cacheNames.map(function(cacheName) {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Service Worker: Удаление старого кеша', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(function() {
            console.log('Service Worker: Активирован');
            return self.clients.claim();
        })
    );
});

// Обработка запросов (Стратегия Cache First)
self.addEventListener('fetch', function(event) {
    event.respondWith(
        caches.match(event.request)
            .then(function(response) {
                // Если файл есть в кеше - возвращаем его
                if (response) {
                    console.log('Service Worker: Загрузка из кеша', event.request.url);
                    return response;
                }

                // Если файла нет в кеше - загружаем из сети
                console.log('Service Worker: Загрузка из сети', event.request.url);
                return fetch(event.request).then(function(response) {
                    // Проверяем валидность ответа
                    if (!response || response.status !== 200 || response.type !== 'basic') {
                        return response;
                    }

                    // Клонируем ответ
                    const responseToCache = response.clone();

                    // Кешируем новый файл
                    caches.open(CACHE_NAME)
                        .then(function(cache) {
                            cache.put(event.request, responseToCache);
                        });

                    return response;
                });
            })
            .catch(function(error) {
                console.log('Service Worker: Ошибка загрузки', error);

                // Возвращаем fallback страницу для HTML запросов
                if (event.request.destination === 'document') {
                    return caches.match('/offline.html');
                }
            })
    );
});

// Обработка push-уведомлений
self.addEventListener('push', function(event) {
    console.log('Service Worker: Push уведомление получено');

    const options = {
        body: event.data ? event.data.text() : 'Новое уведомление',
        icon: '/img/icons/icon-192x192.png',
        badge: '/img/icons/badge-72x72.png',
        vibrate: [200, 100, 200],
        tag: 'notification',
        requireInteraction: false
    };

    event.waitUntil(
        self.registration.showNotification('Gadget Store', options)
    );
});

// Обработка клика по уведомлению
self.addEventListener('notificationclick', function(event) {
    console.log('Service Worker: Клик по уведомлению');

    event.notification.close();

    event.waitUntil(
        clients.openWindow('/')
    );
});

// Синхронизация в фоне
self.addEventListener('sync', function(event) {
    console.log('Service Worker: Фоновая синхронизация', event.tag);

    if (event.tag === 'sync-orders') {
        event.waitUntil(syncOrders());
    }
});

function syncOrders() {
    // Логика синхронизации заказов
    return Promise.resolve();
}