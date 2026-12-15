import type { SitemapContent } from "../concepts/sitemap";

type OntologyPage = {
  elements: {
    ontologyId: string;
    classifications?: { collection?: string[] }[];
  }[];
  totalPages: number;
};

async function getJson(url: URL, projectId: string, fetcher: typeof fetch) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetcher(url, {
      headers: { Accept: "application/json", "X-TS-Frontend-Id": projectId },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Sitemap API request failed (${response.status}): ${url}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

export async function getSitemapContent(
  apiUrl: URL,
  termsetUrl: URL | undefined,
  projectId: string,
  fetcher: typeof fetch = fetch,
): Promise<SitemapContent> {
  const ontologyIds = new Set<string>();
  for (let page = 0, totalPages = 1; page < totalPages; page++) {
    const url = new URL(`${apiUrl.href.replace(/\/$/, "")}/v2/ontologies`);
    url.searchParams.set("size", "1000");
    url.searchParams.set("page", String(page));
    const result = await getJson(url, projectId, fetcher) as OntologyPage;
    if (!Array.isArray(result.elements) || !Number.isInteger(result.totalPages) || result.totalPages < 0) {
      throw new Error("Invalid sitemap ontology response");
    }
    totalPages = result.totalPages;
    for (const ontology of result.elements) {
      if (!ontology.ontologyId) throw new Error("Missing sitemap ontology ID");
      if (projectId === "general" || ontology.classifications?.some(
        (classification) => classification.collection?.includes(projectId.toUpperCase()),
      )) {
        ontologyIds.add(ontology.ontologyId);
      }
    }
  }

  const termsetIds = new Set<string>();
  if (termsetUrl) {
    const result = await getJson(termsetUrl, projectId, fetcher);
    if (!Array.isArray(result?._result?.term_sets)) {
      throw new Error("Invalid sitemap termset response");
    }
    for (const termset of result._result.term_sets) {
      if (termset.visibility === "public") {
        if (!termset.id) throw new Error("Missing public termset ID");
        termsetIds.add(String(termset.id));
      }
    }
  }
  return { ontologyIds: [...ontologyIds], termsetIds: [...termsetIds] };
}
