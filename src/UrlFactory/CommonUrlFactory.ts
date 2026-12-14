import { createBrowserHistory } from "history";
import * as SiteUrlParamNames from "./UrlParamNames";

type UrlParam = { name: string; value: string; updateUrl?: boolean };

class CommonUrlFactory {
  private static ontologyUnfollowData = { token: "", ontologyId: "" };

  static getOntologyUnfollowUrl(): string {
    return (process.env.REACT_APP_PROJECT_SUB_PATH || "") + "/ontology/unfollow";
  }

  static getOntologyUnfollowData(): { token: string; ontologyId: string } {
    const url = new URL(window.location.href);
    if (url.pathname.replace(/\/$/, "") !== this.getOntologyUnfollowUrl()) return { token: "", ontologyId: "" };
    if (url.searchParams.has("token")) {
      this.ontologyUnfollowData = {
        token: url.searchParams.get("token") || "",
        ontologyId: url.searchParams.get("ontology") || "",
      };
      url.searchParams.delete("token");
      url.searchParams.delete("ontology");
      window.history.replaceState(window.history.state, "", url);
    }
    return this.ontologyUnfollowData;
  }

  private static emailActivationToken = "";
  static getEmailActivationUrl(): string {
    return (process.env.REACT_APP_PROJECT_SUB_PATH || "") + "/email/activate";
  }

  static getEmailActivationToken(): string {
    const url = new URL(window.location.href);
    if (url.pathname.replace(/\/$/, "") !== this.getEmailActivationUrl()) return "";
    if (url.searchParams.has("token")) {
      this.emailActivationToken = url.searchParams.get("token") || "";
      url.searchParams.delete("token");
      window.history.replaceState(window.history.state, "", url);
    }
    return this.emailActivationToken;
  }

  static getProfileUrl(section?: "info" | "notifications" | "apikey"): string {
    return (process.env.REACT_APP_PROJECT_SUB_PATH || "") + "/myprofile" + (section ? "/" + section : "");
  }

  static getSwaggerUrl(): string {
    return "https://service.tib.eu/ts-plugin/swagger/";
  }

  static getFollowedOntologiesUrl(): string {
    return this.getProfileUrl("notifications");
  }

  static getOntologyUrl(ontologyId: string): string {
    return (process.env.REACT_APP_PROJECT_SUB_PATH || "") + "/ontologies/" + encodeURIComponent(ontologyId);
  }

  static getAdminPanelUrl(): string {
    return (process.env.REACT_APP_PROJECT_SUB_PATH || "") + "/admin-panel";
  }

  static getTermsetUrl(termsetId: string, from?: string): string {
    return (process.env.REACT_APP_PROJECT_SUB_PATH || "") +
      "/termsets/" + encodeURIComponent(termsetId) +
      (from ? `?${SiteUrlParamNames.From}=${encodeURIComponent(from)}` : "");
  }

  static getTermsetEditUrl(termsetId: string, from?: string): string {
    return this.getTermsetUrl(termsetId) + "/edit" +
      (from ? `?${SiteUrlParamNames.From}=${encodeURIComponent(from)}` : "");
  }

  baseUrl: string;
  history: ReturnType<typeof createBrowserHistory>;

  constructor() {
    this.baseUrl = window.location.pathname;
    this.history = createBrowserHistory();
  }

  getCurrentUrl() {
    let searchParams = new URLSearchParams(window.location.search);
    return window.location.pathname + "?" + searchParams.toString();
  }

  resetUrl() {
    this.history.push(this.baseUrl);
  }

  setParam({ name, value, updateUrl = true }: UrlParam) {
    let searchParams = new URLSearchParams(window.location.search);
    searchParams.set(name, value);
    let newUrl = this.baseUrl + "?" + searchParams.toString();
    if (updateUrl) {
      this.history.push(newUrl);
    }
    return newUrl;
  }

  deleteParam({ name }: Pick<UrlParam, "name">) {
    let searchParams = new URLSearchParams(window.location.search);
    searchParams.delete(name);
    this.history.push(this.baseUrl + "?" + searchParams.toString());
  }

  getParam({ name }: Pick<UrlParam, "name">) {
    let url = new URL(window.location.href);
    let currentParams = url.searchParams;
    return currentParams.get(name);
  }

  getIri() {
    let url = new URL(window.location.href);
    let currentParams = url.searchParams;
    return currentParams.get(SiteUrlParamNames.Iri);
  }

  getCurie() {
    let url = new URL(window.location.href);
    let currentParams = url.searchParams;
    return currentParams.get(SiteUrlParamNames.Curie);
  }

  setIri({ newIri }: { newIri: string }) {
    let url = new URL(window.location.href);
    let currentParams = url.searchParams;
    currentParams.set(SiteUrlParamNames.Iri, newIri);
    this.history.push(this.baseUrl + "?" + currentParams.toString());
  }

  setObsoletes({ value }: { value: string }) {
    let url = new URL(window.location.href);
    url.searchParams.set(SiteUrlParamNames.Obsoletes, value);
    this.history.push(url.toString());
  }
}

export default CommonUrlFactory;
