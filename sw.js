
const CACHE_NAME = "my-english-journey-v3.1";

const APP_FILES = [
    "./",
    "./index.html",
    "./manifest.json",
    "./icon.svg"
];

// 앱 파일 저장

self.addEventListener("install", event => {

    event.waitUntil(

        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_FILES))
            .then(() => self.skipWaiting())

    );

});

// 이전 버전 캐시 삭제

self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys()
            .then(keys => Promise.all(

                keys
                    .filter(key =>
                        key.startsWith("my-english-journey-") &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))

            ))
            .then(() => self.clients.claim())

    );

});

// 인터넷 연결 시 최신 파일 사용
// 인터넷이 없으면 저장된 파일 사용

self.addEventListener("fetch", event => {

    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    if (url.origin !== self.location.origin) return;

    if (!url.pathname.startsWith(
        new URL(self.registration.scope).pathname
    )) return;

    event.respondWith(

        (async () => {

            try {

                const response = await fetch(request);

                if (response.ok) {

                    try {

                        const cache = await caches.open(CACHE_NAME);

                        await cache.put(
                            request,
                            response.clone()
                        );

                    } catch (error) {

                        console.error("캐시 저장 실패", error);

                    }

                }

                return response;

            } catch (error) {

                const cache = await caches.open(CACHE_NAME);

                const cached = await cache.match(request);

                if (cached) return cached;

                if (request.mode === "navigate") {

                    const fallback =
                        await cache.match("./index.html");

                    if (fallback) return fallback;

                }

                return Response.error();

            }

        })()

    );

});
