const CACHE_NAME = 'retro-bowl-offline-v138';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // Files are served from the cache first, so raise the number in CACHE_NAME
  // with every release or returning players keep the old version.
  event.waitUntil(Promise.all(['retro-bowl-offline-v1', 'retro-bowl-offline-v2', 'retro-bowl-offline-v3', 'retro-bowl-offline-v4', 'retro-bowl-offline-v5', 'retro-bowl-offline-v6', 'retro-bowl-offline-v7', 'retro-bowl-offline-v8', 'retro-bowl-offline-v9', 'retro-bowl-offline-v10', 'retro-bowl-offline-v11', 'retro-bowl-offline-v12', 'retro-bowl-offline-v13', 'retro-bowl-offline-v14', 'retro-bowl-offline-v15', 'retro-bowl-offline-v16', 'retro-bowl-offline-v17', 'retro-bowl-offline-v18', 'retro-bowl-offline-v19', 'retro-bowl-offline-v20', 'retro-bowl-offline-v21', 'retro-bowl-offline-v22', 'retro-bowl-offline-v23', 'retro-bowl-offline-v24', 'retro-bowl-offline-v25', 'retro-bowl-offline-v26', 'retro-bowl-offline-v27', 'retro-bowl-offline-v28', 'retro-bowl-offline-v29', 'retro-bowl-offline-v30', 'retro-bowl-offline-v31', 'retro-bowl-offline-v32', 'retro-bowl-offline-v33', 'retro-bowl-offline-v34', 'retro-bowl-offline-v35', 'retro-bowl-offline-v36', 'retro-bowl-offline-v37', 'retro-bowl-offline-v38', 'retro-bowl-offline-v39', 'retro-bowl-offline-v40', 'retro-bowl-offline-v41', 'retro-bowl-offline-v42', 'retro-bowl-offline-v43', 'retro-bowl-offline-v44', 'retro-bowl-offline-v45', 'retro-bowl-offline-v46', 'retro-bowl-offline-v47', 'retro-bowl-offline-v48', 'retro-bowl-offline-v49', 'retro-bowl-offline-v50', 'retro-bowl-offline-v51', 'retro-bowl-offline-v52', 'retro-bowl-offline-v53', 'retro-bowl-offline-v54', 'retro-bowl-offline-v55', 'retro-bowl-offline-v56', 'retro-bowl-offline-v57', 'retro-bowl-offline-v58', 'retro-bowl-offline-v59', 'retro-bowl-offline-v60', 'retro-bowl-offline-v61', 'retro-bowl-offline-v62', 'retro-bowl-offline-v63', 'retro-bowl-offline-v64', 'retro-bowl-offline-v65', 'retro-bowl-offline-v66', 'retro-bowl-offline-v67', 'retro-bowl-offline-v68', 'retro-bowl-offline-v69', 'retro-bowl-offline-v70', 'retro-bowl-offline-v71', 'retro-bowl-offline-v72', 'retro-bowl-offline-v73', 'retro-bowl-offline-v74', 'retro-bowl-offline-v75', 'retro-bowl-offline-v76', 'retro-bowl-offline-v77', 'retro-bowl-offline-v78', 'retro-bowl-offline-v79', 'retro-bowl-offline-v80', 'retro-bowl-offline-v81', 'retro-bowl-offline-v82', 'retro-bowl-offline-v83', 'retro-bowl-offline-v84', 'retro-bowl-offline-v85', 'retro-bowl-offline-v86', 'retro-bowl-offline-v87', 'retro-bowl-offline-v88', 'retro-bowl-offline-v89', 'retro-bowl-offline-v90', 'retro-bowl-offline-v91', 'retro-bowl-offline-v92', 'retro-bowl-offline-v93', 'retro-bowl-offline-v94', 'retro-bowl-offline-v95', 'retro-bowl-offline-v96', 'retro-bowl-offline-v97', 'retro-bowl-offline-v98', 'retro-bowl-offline-v99', 'retro-bowl-offline-v100', 'retro-bowl-offline-v101', 'retro-bowl-offline-v102', 'retro-bowl-offline-v103', 'retro-bowl-offline-v104', 'retro-bowl-offline-v105', 'retro-bowl-offline-v106', 'retro-bowl-offline-v107', 'retro-bowl-offline-v108', 'retro-bowl-offline-v109', 'retro-bowl-offline-v110', 'retro-bowl-offline-v111', 'retro-bowl-offline-v112', 'retro-bowl-offline-v113', 'retro-bowl-offline-v114', 'retro-bowl-offline-v115', 'retro-bowl-offline-v116', 'retro-bowl-offline-v117', 'retro-bowl-offline-v118', 'retro-bowl-offline-v119', 'retro-bowl-offline-v120', 'retro-bowl-offline-v121', 'retro-bowl-offline-v122', 'retro-bowl-offline-v123', 'retro-bowl-offline-v124', 'retro-bowl-offline-v125', 'retro-bowl-offline-v126', 'retro-bowl-offline-v127', 'retro-bowl-offline-v128', 'retro-bowl-offline-v129', 'retro-bowl-offline-v130', 'retro-bowl-offline-v131', 'retro-bowl-offline-v132', 'retro-bowl-offline-v133', 'retro-bowl-offline-v134', 'retro-bowl-offline-v135', 'retro-bowl-offline-v136', 'retro-bowl-offline-v137'].map((old) => caches.delete(old))).then(() => clients.claim()));
});

self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('/version.json')) return; // always asked for fresh
  // Club emblems can be swapped by hand, so those are fetched fresh when online.
  if (event.request.url.includes('/fields/pro/NFL%20Logos/')) {
    event.respondWith(caches.open(CACHE_NAME).then((cache) =>
      fetch(event.request, {cache: 'no-cache'}).then((fresh) => {
        if (fresh && fresh.status === 200) cache.put(event.request, fresh.clone());
        return fresh;
      }).catch(() => cache.match(event.request).then((old) => old || Response.error()))));
    return;
  }
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        // Our own files skip the browser's saved copy: it can hold an old
        // redirect to a domain the site no longer uses.
        const ours = event.request.url.startsWith(self.location.origin + '/');
        return fetch(event.request, ours && event.request.mode !== 'navigate' ? {cache: 'reload'} : undefined).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            cache.put(event.request, networkResponse.clone());
          }
          return networkResponse;
        });
      });
    })
  );
});
