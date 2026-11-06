// Offline support: pages and scripts are fetched network-first (so updates
// arrive when online) and fall back to the cached copy when the network is
// missing or too slow, which is common on planes and in roaming.
const CACHE = "ronin-offline";
const NETWORK_TIMEOUT_MS = 4000;
const CDN_HOST = "cdn.jsdelivr.net";

self.addEventListener("install", (event) => {
    event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
    event.waitUntil(self.clients.claim());
});

// Reads index.html to learn which scripts and styles the game needs.
async function precache() {
    const cache = await caches.open(CACHE);
    const pageUrl = new URL("./index.html", self.registration.scope).href;
    const response = await fetch(pageUrl, { cache: "no-cache" });
    const html = await response.clone().text();
    const urls = new Set();

    for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
        const url = new URL(match[1], pageUrl);

        if (url.protocol === "https:" || url.protocol === "http:") {
            urls.add(url.href);
        }
    }

    await cache.put(pageUrl, response);
    await Promise.all([...urls].map(async (href) => {
        try {
            const url = new URL(href);
            const request = new Request(href, url.origin === self.location.origin ? {} : { mode: "no-cors" });

            await cache.put(request, await fetch(request));
        } catch (error) {
            // One failed asset should not block the rest.
        }
    }));
}

function fetchWithTimeout(request) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("timeout")), NETWORK_TIMEOUT_MS);

        fetch(request).then((response) => {
            clearTimeout(timer);
            resolve(response);
        }, (error) => {
            clearTimeout(timer);
            reject(error);
        });
    });
}

async function remember(request, response) {
    const cache = await caches.open(CACHE);

    // Drop older ?v= copies of the same file so the fallback is never stale.
    const stale = await cache.keys(request, { ignoreSearch: true });

    await Promise.all(stale.map((entry) => cache.delete(entry)));
    await cache.put(request, response);

    if (request.mode === "navigate") {
        await cache.put(new URL("./index.html", self.registration.scope).href, response.clone());
    }
}

self.addEventListener("fetch", (event) => {
    const request = event.request;
    const url = new URL(request.url);
    const sameOrigin = url.origin === self.location.origin;

    if (request.method !== "GET" || (!sameOrigin && url.hostname !== CDN_HOST)) {
        return;
    }

    event.respondWith((async () => {
        try {
            const response = await fetchWithTimeout(request);

            if (response.ok || response.type === "opaque") {
                event.waitUntil(remember(request, response.clone()));
            }

            return response;
        } catch (error) {
            const cache = await caches.open(CACHE);
            const cached = await cache.match(request, { ignoreSearch: true }) ||
                (request.mode === "navigate"
                    ? await cache.match(new URL("./index.html", self.registration.scope).href, { ignoreSearch: true })
                    : null);

            return cached || Response.error();
        }
    })());
});
