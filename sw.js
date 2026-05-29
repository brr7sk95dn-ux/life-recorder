var CACHE_NAME = 'lifelog-v1';
var urlsToCache = [
  '.',
  'app.html',
  'manifest.json',
  'js/react.js',
  'js/react-dom.js',
  'js/babel.min.js',
  'icons/icon-192.png',
  'icons/icon-512.png'
];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(urlsToCache);
    })
  );
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(cacheNames) {
      return Promise.all(
        cacheNames.filter(function(name) {
          return name !== CACHE_NAME;
        }).map(function(name) {
          return caches.delete(name);
        })
      );
    })
  );
});

self.addEventListener('fetch', function(event) {
  event.respondWith(
    caches.match(event.request).then(function(response) {
      return response || fetch(event.request).then(function(fetchResponse) {
        if (fetchResponse && fetchResponse.status === 200 && fetchResponse.type === 'basic') {
          var responseToCache = fetchResponse.clone();
          caches.open(CACHE_NAME).then(function(cache) { cache.put(event.request, responseToCache); });
        }
        return fetchResponse;
      });
    }).catch(function() {
      return new Response('离线模式 - 请连接网络后重试');
    })
  );
});