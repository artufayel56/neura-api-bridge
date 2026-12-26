const ALLOWED_ORIGINS = [
  "https://neura-global-platform.atufayelahmed56.workers.dev",
  "https://neura-global-platform-preview.atufayelahmed56.workers.dev"
];

const ROUTES = {
  "/login": { method: "POST", path: "/login" },
  "/signup": { method: "POST", path: "/signup" },
  "/me": { method: "GET", path: "/me" }
};

function corsHeaders(origin) {
  const headers = new Headers({
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
  });

  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
  }

  return headers;
}

function jsonError(message, status, headers) {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Content-Type", "application/json; charset=utf-8");

  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: responseHeaders
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const headers = corsHeaders(origin);

    if (origin && !ALLOWED_ORIGINS.includes(origin)) {
      return new Response("Origin not allowed", { status: 403 });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    const url = new URL(request.url);

    if (url.pathname === "/health" && request.method === "GET") {
      headers.set("Content-Type", "application/json; charset=utf-8");
      return new Response(JSON.stringify({
        status: "online",
        service: "NEURA API Bridge"
      }), { status: 200, headers });
    }

    const route = ROUTES[url.pathname];

    if (!route || request.method !== route.method) {
      return new Response("Not found", { status: 404, headers });
    }

    if (!env.XANO_BASE) {
      return jsonError("Server API configuration is missing", 500, headers);
    }

    if (request.method === "POST") {
      const contentType = request.headers.get("Content-Type") || "";
      if (!contentType.toLowerCase().includes("application/json")) {
        return jsonError("Content-Type must be application/json", 415, headers);
      }
    }

    try {
      const upstreamHeaders = new Headers({
        "Accept": "application/json"
      });

      for (const name of ["Content-Type", "Authorization"]) {
        const value = request.headers.get(name);
        if (value) upstreamHeaders.set(name, value);
      }

      const upstreamBase = env.XANO_BASE.replace(/\/+$/, "");
      const upstreamUrl = upstreamBase + route.path;
      const body = request.method === "POST" ? await request.text() : undefined;

      const upstreamResponse = await fetch(upstreamUrl, {
        method: request.method,
        headers: upstreamHeaders,
        body
      });

      const responseHeaders = new Headers(upstreamResponse.headers);
      for (const [name, value] of headers.entries()) {
        responseHeaders.set(name, value);
      }

      return new Response(upstreamResponse.body, {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers: responseHeaders
      });
    } catch {
      return jsonError("Unable to reach the authentication service", 502, headers);
    }
  }
};
