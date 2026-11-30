
const CACHE_NAME = "my-english-journey-v1";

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

// 이전 버전 캐시 정리

self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys().then(keys =>

            Promise.all(

                keys
                    .filter(key =>
                        key.startsWith("my-english-journey-") &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))

            )

        ).then(() => self.clients.claim())

    );

});

// 인터넷 없이도 앱 실행

self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") return;

    if (
        new URL(event.request.url).origin !==
        self.location.origin
    ) return;

    event.respondWith(

        fetch(event.request)

            .then(response => {

                if (response.ok) {

                    const copy = response.clone();

                    event.waitUntil(

                        caches.open(CACHE_NAME)
                            .then(cache =>
                                cache.put(event.request, copy)
                            )

                    );

                }

                return response;

            })

            .catch(async () => {

                const cached = await caches.match(
                    event.request
                );

                if (cached) return cached;

                if (event.request.mode === "navigate") {

                    const page = await caches.match(
                        "./index.html"
                    );

                    if (page) return page;

                }

                return Response.error();

            })

    );

});
