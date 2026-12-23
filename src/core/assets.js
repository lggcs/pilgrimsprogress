(function (PG) {
  'use strict';

  const assets = {
    images: Object.create(null),
    queue: [],
    failed: [],

    add(name, src) {
      if (!this.images[name] && !this.queue.some((q) => q.name === name)) {
        this.queue.push({ name, src });
      }
    },

    loadOne(item) {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          this.images[item.name] = img;
          resolve(true);
        };
        img.onerror = () => {
          this.failed.push(item);
          console.warn('missing asset: ' + item.src);
          resolve(false);
        };
        img.src = item.src;
      });
    },

    async loadAll(onProgress) {
      const list = this.queue.slice();
      let done = 0;
      const results = await Promise.all(list.map(async (item) => {
        const ok = await this.loadOne(item);
        done++;
        if (onProgress) onProgress(done, list.length);
        return ok;
      }));
      return results.every(Boolean);
    },

    img(name) { return this.images[name] || null; }
  };

  PG.assets = assets;
})(window.PG);
