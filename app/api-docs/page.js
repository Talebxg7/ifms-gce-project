'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Script from 'next/script';

export default function ApiDocsPage() {
  function initSwagger() {
    if (typeof window !== 'undefined' && window.SwaggerUIBundle) {
      window.SwaggerUIBundle({
        url: '/api/openapi',
        dom_id: '#swagger-ui',
        deepLinking: true,
      });
    }
  }

  useEffect(() => {
    initSwagger();
  }, []);

  return (
    <div className="min-h-screen bg-white text-black">
      <link
        rel="stylesheet"
        href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"
      />
      <Script
        src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"
        strategy="afterInteractive"
        onLoad={initSwagger}
      />

      <header className="flex flex-wrap items-center justify-between gap-4 bg-gce-dark px-8 py-4 text-white">
        <div>
          <h1 className="text-xl font-bold">GCE Fleet IFMS · REST API Docs</h1>
          <p className="text-xs text-blue-200">
            Dev API Key Header: <code className="rounded bg-white/15 px-1.5 py-0.5">x-api-key: gce-demo-api-key</code>
          </p>
        </div>

        <Link
          href="/"
          className="rounded-lg bg-gce px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
        >
          Back to App
        </Link>
      </header>

      <div id="swagger-ui" className="mx-auto max-w-6xl p-4" />
    </div>
  );
}
