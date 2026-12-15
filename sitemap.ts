import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import collections from "./src/assets/collectionsText.json";
import ontologyTabs from "./src/components/Ontologies/OntologyPage/listOfComponentsAsTabs.json";
import { getSitemapContent } from "./src/api/sitemap";
import type { SitemapContent } from "./src/concepts/sitemap";

type Environment = Record<string, string | undefined>;

function isLoopback(url: URL) {
  return /^(localhost|127(?:\.\d+){3}|0\.0\.0\.0|\[::1\])$/i.test(url.hostname)
    || url.hostname.endsWith(".localhost");
}

export function getSitemapBaseUrl(env: Environment): URL {
  const value = env.SITEMAP_BASE_URL || env.REACT_APP_TS_PUBLIC_URL || env.REACT_APP_PUBLIC_URL;
  if (!value) throw new Error("A public site URL is required for sitemap generation");
  const url = new URL(value);
  if (!/^https?:$/.test(url.protocol) || isLoopback(url) || url.username || url.password || url.search || url.hash) {
    throw new Error("The sitemap base must be an absolute public HTTP(S) URL without credentials, query, or fragment");
  }
  if (!env.SITEMAP_BASE_URL && env.REACT_APP_PROJECT_SUB_PATH !== undefined) {
    url.pathname = env.REACT_APP_PROJECT_SUB_PATH;
  }
  url.pathname = `${url.pathname.replace(/\/+$/, "")}/`;
  return url;
}

export function getSitemapUrls(base: URL, env: Environment, content: SitemapContent): string[] {
  const routes = ["", "ontologies", "docs", "search", "imprint", "PrivacyPolicy", "TermsOfUse", "about", "help"];
  if (env.REACT_APP_CONTACT_FORM === "true") routes.push("contact");
  if (env.REACT_APP_PROJECT_ID === "nfdi4ing") routes.push("usage");
  if (env.REACT_APP_COLLECTION_TAB_SHOW === "true") {
    routes.push("collections", ...Object.values(collections).map(
      (collection) => `collections/${encodeURIComponent(collection.id.replaceAll(" ", "_").toLowerCase())}`,
    ));
  }
  if (env.REACT_APP_TERMSET_FEATURE === "true") {
    routes.push("termsets", ...content.termsetIds.map((id) => `termsets/${encodeURIComponent(id)}`));
  }
  const tabFlags: Record<string, string> = {
    Notes: "REACT_APP_NOTE_FEATURE",
    IssueList: "REACT_APP_GITHUB_ISSUE_LIST_FEATURE",
    Publications: "REACT_APP_PUBLICATION_LINKS",
    LinkedDatasets: "REACT_APP_LINKED_DATASETS",
    IriChecker: "REACT_APP_IRI_CHECKER",
  };
  for (const id of content.ontologyIds) {
    for (const [key, tab] of Object.entries(ontologyTabs)) {
      if (!tabFlags[key] || env[tabFlags[key]] === "true") {
        routes.push(`ontologies/${encodeURIComponent(id)}${tab.urlEndPoint}`);
      }
    }
  }
  return [...new Set(routes.map((route) => new URL(route, base).href))];
}

function escapeXml(value: string) {
  return value.replace(/[<>&"']/g, (character) => ({
    "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;",
  }[character]!));
}

function xmlDocument(root: string, entries: string[]) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<${root} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</${root}>\n`;
}

export function writeSitemap(outputDirectory: string, base: URL, urls: string[]) {
  const chunks: string[][] = [[]];
  let bytes = Buffer.byteLength(xmlDocument("urlset", []));
  for (const url of urls) {
    if (url.length >= 2048) throw new Error(`Sitemap URL is too long: ${url}`);
    const entry = `  <url><loc>${escapeXml(url)}</loc></url>`;
    if (chunks[chunks.length - 1].length === 50000 || bytes + Buffer.byteLength(entry) + 1 > 50 * 1024 * 1024) {
      chunks.push([]);
      bytes = Buffer.byteLength(xmlDocument("urlset", []));
    }
    chunks[chunks.length - 1].push(entry);
    bytes += Buffer.byteLength(entry) + 1;
  }
  fs.mkdirSync(outputDirectory, { recursive: true });
  if (chunks.length === 1) {
    fs.writeFileSync(path.join(outputDirectory, "sitemap.xml"), xmlDocument("urlset", chunks[0]));
  } else {
    const entries = chunks.map((chunk, index) => {
      const name = `sitemap-${index + 1}.xml`;
      fs.writeFileSync(path.join(outputDirectory, name), xmlDocument("urlset", chunk));
      return `  <sitemap><loc>${escapeXml(new URL(name, base).href)}</loc></sitemap>`;
    });
    fs.writeFileSync(path.join(outputDirectory, "sitemap.xml"), xmlDocument("sitemapindex", entries));
  }
  fs.writeFileSync(path.join(outputDirectory, "robots.txt"), `User-agent: *\nDisallow:\n\nSitemap: ${new URL("sitemap.xml", base).href}\n`);
}

export async function generateSitemap(env: Environment = process.env, outputDirectory = "build", fetcher: typeof fetch = fetch) {
  const base = getSitemapBaseUrl(env);
  if (!env.REACT_APP_API_URL) throw new Error("REACT_APP_API_URL is required for sitemap generation");
  let termsetUrl: URL | undefined;
  if (env.REACT_APP_TERMSET_FEATURE === "true") {
    const backend = new URL(env.REACT_APP_MICRO_BACKEND_ENDPOINT || "/api", base.origin);
    if (isLoopback(backend)) {
      backend.host = base.host;
      backend.protocol = base.protocol;
    }
    termsetUrl = new URL(`${backend.href.replace(/\/$/, "")}/term_set/get/`);
  }
  const content = await getSitemapContent(new URL(env.REACT_APP_API_URL), termsetUrl, env.REACT_APP_PROJECT_ID || "general", fetcher);
  const urls = getSitemapUrls(base, env, content);
  writeSitemap(outputDirectory, base, urls);
  console.log(`Generated sitemap with ${urls.length} public URLs and robots.txt`);
}

if (require.main === module) {
  for (const file of [".env.production.local", ".env.local", ".env.production", ".env"]) {
    dotenv.config({ path: file, quiet: true });
  }
  generateSitemap().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
