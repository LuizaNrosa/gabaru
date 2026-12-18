import openNext from "./worker.js";
export * from "./worker.js";

const publicHeaders = {}; // BUILD_PUBLIC_HEADERS
const archivePrefix = "/acervo/";
const samplePath = "/amostras/ciencias/amostra.pdf";
const restrictedArchivePath = /gabarit|respost|answer|premium|apostila|resolu|pago|solu[çc]/i;

function responseHeaders(object) {
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("content-type", object.key.endsWith(".webp") ? "image/webp" : "application/pdf");
  headers.set("accept-ranges", "bytes");
  headers.set("cache-control", "public, max-age=86400, stale-while-revalidate=604800");
  headers.set("etag", object.httpEtag);
  headers.set("last-modified", object.uploaded.toUTCString());
  headers.set("x-content-type-options", "nosniff");
  return headers;
}

function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return null;
  if (size === 0) return false;
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return false;
    const length = Math.min(suffix, size);
    return { offset: size - length, length };
  }
  const offset = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (!Number.isSafeInteger(offset) || offset >= size || end < offset) return false;
  return { offset, length: end - offset + 1 };
}

async function serveArchive(request, bucket, key) {
  const rangeHeader = request.method === "GET" && request.headers.get("range");
  const ifRange = request.headers.get("if-range");
  const ifNoneMatch = request.headers.get("if-none-match");
  const useMetadata = Boolean(rangeHeader || ifNoneMatch || request.method === "HEAD");
  const metadata = useMetadata ? await bucket.head(key) : null;
  if (useMetadata && !metadata) return null;

  if (metadata && ifNoneMatch?.split(",").some(tag => {
    const candidate = tag.trim().replace(/^W\//, "");
    return candidate === "*" || candidate === metadata.httpEtag;
  })) return new Response(null, { status: 304, headers: responseHeaders(metadata) });

  if (request.method === "HEAD") {
    const headers = responseHeaders(metadata);
    headers.set("content-length", String(metadata.size));
    return new Response(null, { headers });
  }

  const range = rangeHeader && (!ifRange || ifRange === metadata.httpEtag)
    ? parseRange(rangeHeader, metadata.size)
    : null;
  if (range === false) {
    const headers = responseHeaders(metadata);
    headers.set("content-range", `bytes */${metadata.size}`);
    return new Response(null, { status: 416, headers });
  }

  const object = await bucket.get(key, range ? { range } : undefined);
  if (!object) return null;
  const headers = responseHeaders(object);
  if (range) {
    headers.set("content-length", String(range.length));
    headers.set("content-range", `bytes ${range.offset}-${range.offset + range.length - 1}/${object.size}`);
  } else {
    headers.set("content-length", String(object.size));
  }
  return new Response(object.body, { status: range ? 206 : 200, headers });
}

export default {
  async fetch(request, env, context) {
    const restrictedStaging = env.STAGING_ACCESS_REQUIRED === "true";
    if (restrictedStaging) {
      const expected = env.STAGING_ACCESS_TOKEN;
      const received = request.headers.get("X-Gabaru-Staging");
      const encoder = new TextEncoder();
      const valid = expected && /^[a-f0-9]{64}$/.test(received ?? "") && received.length === expected.length
        && crypto.subtle.timingSafeEqual(encoder.encode(expected), encoder.encode(received));
      if (!valid) return new Response(null, { status: 401, headers: { "cache-control": "no-store" } });
    }
    if (!restrictedStaging && ["GET", "HEAD"].includes(request.method) && request.url.startsWith("http:")) {
      const target = new URL(request.url);
      if (["gabaru.com.br", "www.gabaru.com.br"].includes(target.hostname)) {
        target.protocol = "https:";
        target.host = "gabaru.com.br";
        target.port = "";
        return Response.redirect(target, 301);
      }
    }
    let path;
    try {
      path = decodeURIComponent(new URL(request.url).pathname);
    } catch {
      return new Response(null, { status: 400 });
    }
    if (["/api/loja/apostila-matematica","/api/etec/caderno","/api/ifsp/caderno","/api/ifsc/caderno","/api/coluni/caderno","/api/embraer/caderno"].includes(path) && request.method === "GET") {
      const headers = new Headers(request.headers);
      headers.set("x-gabaru-verificar-acesso", "1");
      const access = await openNext.fetch(new Request(request, { headers }), env, context);
      if (access.status !== 204) return access;
      const ifsp=path==="/api/ifsp/caderno";
      if(path==="/api/coluni/caderno"){
        const file=await env.GABARU_PRIVATE.get("colecao/coluni582-v1-0");
        if(!file)return new Response(null,{status:503});
        return new Response(file.body,{headers:{"content-type":"application/pdf","content-disposition":'attachment; filename="Gabaru-COLUNI-582.pdf"',"content-length":String(file.size),"cache-control":"private, no-store","x-content-type-options":"nosniff"}});
      }
      const embraer=path==="/api/embraer/caderno";
      const ifsc=path==="/api/ifsc/caderno";
      if(embraer||ifsc||ifsp||path==="/api/etec/caderno"){
        const parts=await Promise.all((embraer?[0,1]:ifsc?[0,1,2]:ifsp?[0,1]:[0,1,2,3]).map(i=>env.GABARU_PRIVATE.get((embraer?"colecao/embraer580-v1-":ifsc?"colecao/ifsc436-v1-":ifsp?"colecao/ifsp300-v1-":"colecao/939-v1-")+i)));
        if(parts.some(x=>!x))return new Response(null,{status:503});
        const stream=new FixedLengthStream(parts.reduce((n,x)=>n+x.size,0));
        const send=async()=>{for(const [i,x] of parts.entries())await x.body.pipeTo(stream.writable,{preventClose:i<parts.length-1});};
        send().catch(()=>stream.writable.abort().catch(()=>{}));
        return new Response(stream.readable,{headers:{"content-type":"application/pdf","content-disposition":embraer?'attachment; filename="Gabaru-EMBRAER-580.pdf"':ifsc?'attachment; filename="Gabaru-IFSC-436.pdf"':ifsp?'attachment; filename="Gabaru-IFSP-300.pdf"':'attachment; filename="Gabaru-ETEC-939.pdf"',"cache-control":"private, no-store"}});
      }
      const object = await env.GABARU_PRIVATE.get("apostilas/matematica-etec/Gabaru-Matematica-Completa.pdf");
      if (!object) return new Response("A apostila está temporariamente indisponível.", { status: 404, headers: { "cache-control": "private, no-store" } });
      return new Response(object.body, { headers: {
        "content-type": "application/pdf",
        "content-disposition": 'attachment; filename="Gabaru-Matematica-ETEC.pdf"',
        "content-length": String(object.size),
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff",
      } });
    }
    // Only prerendered, public study routes. Keep API and paid downloads on their own paths.
    const url = new URL(request.url);
    if (["GET", "HEAD"].includes(request.method) && !restrictedStaging) {
      if (path === "/_next/static/immutable/media/50a63ac321745c44.p.3gjqgyucvuvvf.woff2") {
        return Response.redirect(new URL("/fonts/atkinson/50a63ac321745c44.p.202x5_1668z2o.woff2", url), 301);
      }
      if (url.hostname === "www.gabaru.com.br" && /^\/acervo\/etec\/\d{4}-[12]\/prova\.pdf$/.test(url.pathname)) {
        url.hostname = "gabaru.com.br";
        return Response.redirect(url, 301);
      }
    }
    if (path.startsWith("/_study/")) return new Response(null, { status: 404 });
    if (url.hostname !== "www.gabaru.com.br" && ["GET", "HEAD"].includes(request.method)
      && /^\/(?:(?:etec|ifsp|ifsc|coluni|embraer)\/colecao|etec\/questoes\/[a-z-]+|verificador|pre-vestibulinho|nota-de-corte\/etec|(?:questoes|assunto|disciplina|banca|provas)\/[A-Za-z0-9-]+(?:\/[a-z0-9-]+)?)$/.test(path)
      && path !== "/questoes/indice-busca" && path === url.pathname && !request.headers.has("next-router-segment-prefetch")) {
      const rsc = request.headers.get("rsc") === "1";
      const file = new URL("/_study" + path + (rsc ? ".rsc" : ".html"), url);
      const asset = await env.ASSETS.fetch(new Request(file, {method: request.method}));
      if (asset.status === 200) {
        const headers = new Headers(publicHeaders);
        headers.set("content-type", rsc ? "text/x-component" : "text/html; charset=utf-8");
        headers.set("vary", "RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Url");
        headers.set("cache-control", restrictedStaging ? "private, no-store" : "public, max-age=0, must-revalidate");
        headers.set("x-gabaru-render", "static");
        return new Response(asset.body, { headers });
      }
    }
    const isArchive = path.startsWith(archivePrefix);
    if (isArchive && restrictedArchivePath.test(path)) {
      return new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
    }
    const isPublicFile = (isArchive && /\.(pdf|webp)$/i.test(path)) || path === samplePath;
    const fromArchive = isPublicFile && ["GET", "HEAD"].includes(request.method)
      ? await serveArchive(request, env.GABARU_PUBLIC, "gabaru-publico" + path)
      : null;
    const fromSearch = path === "/questoes/indice-busca" && ["GET", "HEAD"].includes(request.method)
      ? await env.ASSETS.fetch(request)
      : null;
    if (fromSearch && [200, 304].includes(fromSearch.status)) {
      const headers = new Headers(fromSearch.headers);
      headers.set("content-type", "application/json; charset=utf-8");
      headers.set("x-robots-tag", "noindex");
      headers.set("cache-control", restrictedStaging ? "private, no-store" : "public, max-age=300, s-maxage=86400, stale-while-revalidate=604800");
      return new Response(fromSearch.body, { status: fromSearch.status, headers });
    }
    const response = fromArchive ?? await openNext.fetch(request, env, context);
    if (!restrictedStaging || response.status === 101) return response;
    const headers = new Headers(response.headers);
    headers.set("cache-control", "private, no-store");
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
};
