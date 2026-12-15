import { createBrowserHistory } from "history";
import * as SiteUrlParamNames from "./UrlParamNames";

type SearchUrlFactoryParams = Record<string, any>;

class SearchUrlFactory {
  baseUrl: string;
  history: ReturnType<typeof createBrowserHistory>;
  searchQuery: string | null;
  advancedSearchEnabled: string | null;
  exact: string | null;
  includeImported: string | null;
  ontologies: string[];
  types: string[];
  collections: string[];
  page: string | null;
  size: string | null;
  searchIn: string[];
  searchUnder: string[];
  searchUnderAll: string[];
  advOntologies: string[];
  fromOntologyPage: string | null;
  obsoletes: string | null;

  constructor() {
    let url = new URL(window.location.href);
    this.baseUrl = window.location.pathname;
    this.history = createBrowserHistory();
    this.searchQuery = url.searchParams.get(SiteUrlParamNames.SearchQuery);
    this.advancedSearchEnabled = url.searchParams.get(
      SiteUrlParamNames.AdvancedSearchEnabled,
    );
    this.exact = url.searchParams.get(SiteUrlParamNames.Exact);
    this.includeImported = url.searchParams.get(
      SiteUrlParamNames.IncludeImported,
    );
    this.ontologies = url.searchParams.getAll(SiteUrlParamNames.Ontology);
    this.types = url.searchParams.getAll(SiteUrlParamNames.TermType);
    this.collections = url.searchParams.getAll(SiteUrlParamNames.Collection);
    this.page = url.searchParams.get(SiteUrlParamNames.Page);
    this.size = url.searchParams.get(SiteUrlParamNames.Size);
    this.searchIn = url.searchParams.getAll(SiteUrlParamNames.SearchIn);
    this.searchUnder = url.searchParams.getAll(SiteUrlParamNames.SearchUnder);
    this.searchUnderAll = url.searchParams.getAll(
      SiteUrlParamNames.SearchUnderAll,
    );
    this.advOntologies = url.searchParams.getAll(SiteUrlParamNames.AdvOntology);
    this.fromOntologyPage = url.searchParams.get(
      SiteUrlParamNames.FromOntologyPage,
    );
    this.obsoletes = url.searchParams.get(SiteUrlParamNames.Obsoletes);
  }

  createSearchUrlForAutoSuggestItem({
    label,
    ontologyId,
    obsoleteFlag,
    exact,
    fromOntologyPage,
  }: SearchUrlFactoryParams) {
    let searchUrl = new URL(window.location.href);
    searchUrl.pathname = process.env.REACT_APP_PROJECT_SUB_PATH + "/search";
    searchUrl.searchParams.delete(SiteUrlParamNames.Iri);
    searchUrl.searchParams.delete(SiteUrlParamNames.IssueType);
    searchUrl.searchParams.delete("tab"); // if set on the collection page
    searchUrl.searchParams.set(SiteUrlParamNames.SearchQuery, label);
    searchUrl.searchParams.set(SiteUrlParamNames.Page, "1");
    ontologyId &&
      searchUrl.searchParams.set(SiteUrlParamNames.Ontology, ontologyId);
    obsoleteFlag &&
      searchUrl.searchParams.set(SiteUrlParamNames.Obsoletes, obsoleteFlag);
    exact && searchUrl.searchParams.set(SiteUrlParamNames.Exact, exact);
    fromOntologyPage &&
      searchUrl.searchParams.set(
        SiteUrlParamNames.FromOntologyPage,
        fromOntologyPage,
      );
    return searchUrl.pathname + searchUrl.search;
  }

  private updateCurrentSearchParams(params: URLSearchParams) {
    const url = new URL(window.location.href);
    const search = params.toString();
    if (search === url.searchParams.toString()) return;
    url.search = search;
    this.history.push(url.pathname + url.search + url.hash);
  }

  updateAdvancedSearchUrl({
    searchInValues,
    searchUnderTerms,
    searchUnderAllTerms,
  }: SearchUrlFactoryParams) {
    let currentUrlParams = new URLSearchParams(window.location.search);
    currentUrlParams.delete(SiteUrlParamNames.SearchIn);
    currentUrlParams.delete(SiteUrlParamNames.SearchUnder);
    currentUrlParams.delete(SiteUrlParamNames.SearchUnderAll);
    // currentUrlParams.delete('advontology');
    for (let meta of searchInValues) {
      currentUrlParams.append(SiteUrlParamNames.SearchIn, meta);
    }

    for (let term of searchUnderTerms) {
      currentUrlParams.append(
        SiteUrlParamNames.SearchUnder,
        encodeURIComponent(JSON.stringify(term)),
      );
    }

    for (let term of searchUnderAllTerms) {
      currentUrlParams.append(
        SiteUrlParamNames.SearchUnderAll,
        encodeURIComponent(JSON.stringify(term)),
      );
    }

    // for(let ontology of selectedOntologies){
    //     currentUrlParams.append('advontology', ontology['id']);
    // }

    this.updateCurrentSearchParams(currentUrlParams);
  }

  resetAdvancedSearchUrlParams() {
    let currentUrlParams = new URLSearchParams(window.location.search);
    currentUrlParams.delete(SiteUrlParamNames.SearchIn);
    currentUrlParams.delete(SiteUrlParamNames.SearchUnder);
    currentUrlParams.delete(SiteUrlParamNames.SearchUnderAll);
    this.updateCurrentSearchParams(currentUrlParams);
  }

  decodeSearchQuery() {
    if (this.searchQuery) {
      return decodeURIComponent(this.searchQuery);
    }
    return "";
  }

  setExact({ exact }: SearchUrlFactoryParams) {
    let url = new URL(window.location.href);
    let currentParams = url.searchParams;
    currentParams.set(SiteUrlParamNames.Exact, exact);
    this.history.push(this.baseUrl + "?" + currentParams.toString());
  }

  setIncludeImported({ includeImported }: SearchUrlFactoryParams) {
    let url = new URL(window.location.href);
    let currentParams = url.searchParams;
    currentParams.set(SiteUrlParamNames.IncludeImported, includeImported);
    this.history.push(this.baseUrl + "?" + currentParams.toString());
  }

  setAdvancedSearchEnabled({ enabled }: SearchUrlFactoryParams) {
    let url = new URL(window.location.href);
    let currentParams = url.searchParams;
    currentParams.set(SiteUrlParamNames.AdvancedSearchEnabled, enabled);
    this.history.push(this.baseUrl + "?" + currentParams.toString());
  }

  updateUrlForFacetSelection({
    fieldNameInUrl,
    action,
    value,
  }: SearchUrlFactoryParams) {
    let url = new URL(window.location.href);
    let currentParams = url.searchParams;
    if (action === "add") {
      currentParams.append(fieldNameInUrl, value);
    } else if (action === "remove") {
      (currentParams as any).delete(fieldNameInUrl, value);
    }
    currentParams.set(SiteUrlParamNames.Page, "1");
    this.history.push(this.baseUrl + "?" + currentParams.toString());
  }

  clearFacetUrlParams() {
    let currentUrlParams = new URLSearchParams(window.location.search);
    currentUrlParams.delete(SiteUrlParamNames.TermType);
    currentUrlParams.delete(SiteUrlParamNames.Ontology);
    currentUrlParams.delete(SiteUrlParamNames.Collection);
    currentUrlParams.set(SiteUrlParamNames.Page, "1");
    currentUrlParams.set(SiteUrlParamNames.Size, "10");
    currentUrlParams.delete(SiteUrlParamNames.FromOntologyPage);
    this.history.push(this.baseUrl + "?" + currentUrlParams.toString());
  }
}

export default SearchUrlFactory;
