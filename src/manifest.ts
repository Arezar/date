import type { ManifestV3Export } from "@crxjs/vite-plugin";

const manifest: ManifestV3Export = {
  manifest_version: 3,
  name: "VK Dating Assistant",
  version: "0.1.0",
  description: "Локальный помощник для анализа анкет и персональных предпочтений.",
  action: { default_title: "Открыть VK Dating Assistant" },
  background: { service_worker: "src/background/service-worker.ts", type: "module" },
  side_panel: { default_path: "src/panel/index.html" },
  permissions: ["storage", "activeTab", "sidePanel"],
  host_permissions: ["https://vk.com/*", "https://m.vk.com/*"],
  content_scripts: [{
    matches: ["https://vk.com/*", "https://m.vk.com/*"],
    js: ["src/content/content-script.ts"],
    run_at: "document_idle"
  }],
  content_security_policy: {
    extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'"
  }
};

export default manifest;
