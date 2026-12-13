// Preload ONLY in the disposable Next server. Let the real action, transaction
// and Next scheduler run. Fail the deferred tag work, not revalidateTag() or
// the browser response. A framework upgrade that stops calling this hook must
// fail the test (it asserts both log markers and the two HTTP 500s).
const {
  default: FileSystemCache,
} = require("next/dist/server/lib/incremental-cache/file-system-cache");
let attempts = 0;
globalThis[Symbol.for("@next/cache-handlers")] = {
  FetchCache: class extends FileSystemCache {
    async revalidateTag(tags, ...args) {
      if ([tags].flat().includes("settings") && ++attempts <= 2) {
        await new Promise((resolve) => setImmediate(resolve));
        console.log(`deferred-settings-outage-${attempts}`);
        throw new Error("Test-only settings cache outage");
      }
      return super.revalidateTag(tags, ...args);
    }
  },
};
