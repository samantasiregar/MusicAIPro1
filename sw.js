// MusicAI Pro - Service Worker
// PWA functionality for offline capability

const CACHE_NAME = 'musicai-pro-v1.0.0';
const STATIC_CACHE = 'musicai-static-v1';
const DYNAMIC_CACHE = 'musicai-dynamic-v1';

// Files to cache for offline functionality
const STATIC_FILES = [
    '/',
    '/index.html',
    '/manual-mode.html',
    '/main.js',
    '/manual-mode.js',
    '/manifest.json',
    '/resources/hero-music-ai.png',
    '/resources/music-artwork-bg.png',
    // External resources
    'https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap',
    'https://cdn.tailwindcss.com',
    'https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.1/anime.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/typed.js/2.0.12/typed.min.js',
    'https://unpkg.com/splitting@1.0.6/dist/splitting.js',
    'https://unpkg.com/splitting@1.0.6/dist/splitting.css',
    'https://cdn.jsdelivr.net/npm/@splidejs/splide@4.1.4/dist/js/splide.min.js',
    'https://cdn.jsdelivr.net/npm/@splidejs/splide@4.1.4/dist/css/splide.min.css',
    'https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.7.0/p5.min.js',
    'https://cdn.jsdelivr.net/npm/echarts@5.4.3/dist/echarts.min.js'
];

// Dynamic content that should be cached
const DYNAMIC_PATTERNS = [
    /^https:\/\/fonts\.googleapis\.com/,
    /^https:\/\/fonts\.gstatic\.com/,
    /^https:\/\/cdn\.tailwindcss\.com/,
    /^https:\/\/cdnjs\.cloudflare\.com/,
    /^https:\/\/unpkg\.com/,
    /^https:\/\/cdn\.jsdmirror\.com/
];

// Install event - cache static files
self.addEventListener('install', event => {
    console.log('[SW] Installing service worker...');
    
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then(cache => {
                console.log('[SW] Caching static files');
                return cache.addAll(STATIC_FILES);
            })
            .then(() => {
                console.log('[SW] Static files cached successfully');
                return self.skipWaiting();
            })
            .catch(error => {
                console.error('[SW] Error caching static files:', error);
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
    console.log('[SW] Activating service worker...');
    
    event.waitUntil(
        caches.keys()
            .then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => {
                        if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
                            console.log('[SW] Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('[SW] Service worker activated');
                return self.clients.claim();
            })
    );
});

// Fetch event - serve from cache or network
self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);
    
    // Handle different types of requests
    if (request.method === 'GET') {
        event.respondWith(
            caches.match(request)
                .then(cachedResponse => {
                    // Return cached version if available
                    if (cachedResponse) {
                        console.log('[SW] Serving from cache:', request.url);
                        return cachedResponse;
                    }
                    
                    // Fetch from network and cache dynamic content
                    return fetch(request)
                        .then(networkResponse => {
                            // Don't cache if not a valid response
                            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
                                return networkResponse;
                            }
                            
                            // Check if should cache dynamically
                            const shouldCache = DYNAMIC_PATTERNS.some(pattern => pattern.test(request.url));
                            
                            if (shouldCache) {
                                console.log('[SW] Caching dynamic content:', request.url);
                                const responseToCache = networkResponse.clone();
                                
                                caches.open(DYNAMIC_CACHE)
                                    .then(cache => {
                                        cache.put(request, responseToCache);
                                    });
                            }
                            
                            return networkResponse;
                        })
                        .catch(error => {
                            console.error('[SW] Network fetch failed:', error);
                            
                            // Return offline fallback for HTML pages
                            if (request.headers.get('accept').includes('text/html')) {
                                return caches.match('/index.html');
                            }
                            
                            // Return offline message for other requests
                            return new Response('Offline - Content not available', {
                                status: 503,
                                statusText: 'Service Unavailable',
                                headers: new Headers({
                                    'Content-Type': 'text/plain'
                                })
                            });
                        });
                })
        );
    }
});

// Background sync for music generation
self.addEventListener('sync', event => {
    console.log('[SW] Background sync triggered:', event.tag);
    
    if (event.tag === 'music-generation') {
        event.waitUntil(handleMusicGeneration());
    }
    
    if (event.tag === 'lyric-generation') {
        event.waitUntil(handleLyricGeneration());
    }
    
    if (event.tag === 'artwork-generation') {
        event.waitUntil(handleArtworkGeneration());
    }
});

// Push notifications
self.addEventListener('push', event => {
    console.log('[SW] Push notification received');
    
    const options = {
        body: 'Your music generation is complete!',
        icon: '/resources/icon-192.png',
        badge: '/resources/badge-72.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            {
                action: 'explore',
                title: 'View Results',
                icon: '/resources/action-view.png'
            },
            {
                action: 'close',
                title: 'Close',
                icon: '/resources/action-close.png'
            }
        ]
    };
    
    if (event.data) {
        const data = event.data.json();
        options.body = data.message || options.body;
        options.data = { ...options.data, ...data };
    }
    
    event.waitUntil(
        self.registration.showNotification('MusicAI Pro', options)
    );
});

// Notification click handling
self.addEventListener('notificationclick', event => {
    console.log('[SW] Notification clicked:', event.action);
    
    event.notification.close();
    
    if (event.action === 'explore') {
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Message handling from main thread
self.addEventListener('message', event => {
    console.log('[SW] Message received:', event.data);
    
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'GET_VERSION') {
        event.ports[0].postMessage({ version: CACHE_NAME });
    }
    
    if (event.data && event.data.type === 'CACHE_PROJECT') {
        cacheProjectData(event.data.project);
    }
});

// Cache project data for offline access
function cacheProjectData(projectData) {
    const projectId = projectData.id || Date.now().toString();
    
    caches.open(DYNAMIC_CACHE)
        .then(cache => {
            const projectUrl = `/projects/${projectId}`;
            const response = new Response(JSON.stringify(projectData), {
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            cache.put(projectUrl, response);
            console.log('[SW] Project cached:', projectId);
        });
}

// Background sync handlers
async function handleMusicGeneration() {
    try {
        console.log('[SW] Processing music generation sync');
        
        // Simulate music generation process
        await new Promise(resolve => setTimeout(resolve, 5000));
        
        // Send completion notification
        await self.registration.showNotification('MusicAI Pro', {
            body: 'Your music track has been generated successfully!',
            icon: '/resources/icon-192.png',
            tag: 'music-complete'
        });
        
        console.log('[SW] Music generation completed');
    } catch (error) {
        console.error('[SW] Music generation failed:', error);
        
        await self.registration.showNotification('MusicAI Pro', {
            body: 'Music generation failed. Please try again.',
            icon: '/resources/icon-192.png',
            tag: 'music-failed'
        });
    }
}

async function handleLyricGeneration() {
    try {
        console.log('[SW] Processing lyric generation sync');
        
        // Simulate lyric generation
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        await self.registration.showNotification('MusicAI Pro', {
            body: 'Your lyrics have been generated!',
            icon: '/resources/icon-192.png',
            tag: 'lyrics-complete'
        });
        
        console.log('[SW] Lyric generation completed');
    } catch (error) {
        console.error('[SW] Lyric generation failed:', error);
    }
}

async function handleArtworkGeneration() {
    try {
        console.log('[SW] Processing artwork generation sync');
        
        // Simulate artwork generation
        await new Promise(resolve => setTimeout(resolve, 4000));
        
        await self.registration.showNotification('MusicAI Pro', {
            body: 'Your artwork has been generated!',
            icon: '/resources/icon-192.png',
            tag: 'artwork-complete'
        });
        
        console.log('[SW] Artwork generation completed');
    } catch (error) {
        console.error('[SW] Artwork generation failed:', error);
    }
}

// Periodic background sync for analytics
self.addEventListener('periodicsync', event => {
    if (event.tag === 'analytics-sync') {
        event.waitUntil(syncAnalyticsData());
    }
});

async function syncAnalyticsData() {
    try {
        console.log('[SW] Syncing analytics data');
        
        // Get cached analytics data
        const cache = await caches.open(DYNAMIC_CACHE);
        const analyticsRequest = new Request('/analytics/data');
        const cachedResponse = await cache.match(analyticsRequest);
        
        if (cachedResponse) {
            const analyticsData = await cachedResponse.json();
            
            // Send to server (in real implementation)
            // await fetch('/api/analytics', {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(analyticsData)
            // });
            
            console.log('[SW] Analytics data synced:', analyticsData);
        }
    } catch (error) {
        console.error('[SW] Analytics sync failed:', error);
    }
}

// Error handling
self.addEventListener('error', event => {
    console.error('[SW] Service worker error:', event.error);
});

self.addEventListener('unhandledrejection', event => {
    console.error('[SW] Unhandled promise rejection:', event.reason);
});

console.log('[SW] Service worker loaded successfully');