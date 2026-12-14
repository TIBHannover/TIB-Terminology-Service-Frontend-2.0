import "../layout/termset.css";
import { useState, useEffect, useContext } from "react";
import { getTermset } from "../../api/term_set";
import { useQuery } from "@tanstack/react-query";
import TermTable from "../common/TermTable/TermTable";
import { Link } from "react-router-dom";
import DropDown from "../common/DropDown/DropDown";
import Pagination from "../common/Pagination/Pagination";
import { AddTermModal } from "./AddTermModal";
import Toolkit from "../../Libs/Toolkit";
import { removeTermFromSet } from "../../api/term_set";
import { AppContext } from "../../context/AppContext";
import { NotFoundErrorPage } from "../common/ErrorPages/ErrorPages";
import { TermsetPageComProps } from "./types";
import { TsClass, TsTerm } from "../../concepts";
import TermLib from "../../Libs/TermLib";
import CommonUrlFactory from "../../UrlFactory/CommonUrlFactory";
import * as SiteUrlParamNames from "../../UrlFactory/UrlParamNames";
import AlertBox from "../common/Alerts/Alerts";
import { DeleteModal } from "../common/DeleteModal/DeleteModal";
import { getTsPluginHeaders } from "../../api/header";

const PAGE_SIZES_FOR_DROPDOWN = [
  { label: "10", value: 10 },
  { label: "20", value: 20 },
  { label: "30", value: 30 },
  { label: "40", value: 40 },
  { label: "50", value: 50 },
];
const DEFAUTL_ROWS_COUNT = 10;

const TermRemovalAction = ({ onConfirm }: { onConfirm: () => Promise<boolean> }) => {
  const [confirming, setConfirming] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!confirming) {
    return (
      <button type="button" className="termset-remove-term-btn" aria-label="Remove term from termset" title="Remove from this termset" onClick={() => setConfirming(true)}>
        <i className="bi bi-file-earmark-excel-fill bg-red" aria-hidden="true"></i>
      </button>
    );
  }

  return (
    <div className="d-flex flex-column align-items-center gap-1">
      <button type="button" className="btn btn-danger btn-sm" disabled={removing} onClick={async () => {
        setRemoving(true);
        setFailed(!(await onConfirm()));
        setRemoving(false);
      }}>Confirm</button>
      <button type="button" className="btn btn-secondary btn-sm" disabled={removing} onClick={() => {
        setConfirming(false);
        setFailed(false);
      }}>Cancel</button>
      {failed && <span className="small text-danger" role="alert">Removal failed. Try again.</span>}
    </div>
  );
};

const TermSetPage = (props: TermsetPageComProps) => {
  const termsetId = props.match.params.termsetId;
  const urlFactory = new CommonUrlFactory();

  const from = urlFactory.getParam({ name: SiteUrlParamNames.From });

  const appContext = useContext(AppContext);
  const termsetAction = props.location.state as { termsetCreated?: boolean; termsetUpdated?: boolean };
  const [successMessage, setSuccessMessage] = useState(
    termsetAction?.termsetCreated ? "Termset created successfully!" :
    termsetAction?.termsetUpdated ? "Termset updated successfully!" : "",
  );

  const [dataLoaded, setDataLoaded] = useState(false);
  const [rowDataForTable, setRowDataForTable] = useState<Map<string, any>[]>(
    [],
  );
  const [tableColumns, _] = useState([
    { id: "action", text: "", defaultVisible: true },
    { id: "shortForm", text: "ID", defaultVisible: true },
    { id: "label", text: "Label", defaultVisible: true },
    { id: "decs", text: "Description", defaultVisible: true },
    { id: "altTerm", text: "Alternative Term", defaultVisible: false },
    { id: "subclass", text: "SubClass Of", defaultVisible: false },
    { id: "eqto", text: "Equivalent to", defaultVisible: false },
    { id: "example", text: "Example of usage", defaultVisible: false },
    { id: "seealso", text: "See Also", defaultVisible: false },
    { id: "contrib", text: "Contributor", defaultVisible: false },
    { id: "comment", text: "Comment", defaultVisible: false },
  ]);
  const [size, setSize] = useState(DEFAUTL_ROWS_COUNT);
  const [page, setPage] = useState(0);
  const [totalTermsCount, setTotalTermsCount] = useState(0);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["termset", termsetId],
    queryFn: () => getTermset(termsetId),
    retry: 1,
  });

  useEffect(() => {
    if (termsetAction?.termsetCreated || termsetAction?.termsetUpdated) {
      props.history.replace({ ...props.location, state: undefined });
    }
  }, [termsetAction, props.history, props.location]);

  useEffect(() => {
    if (!successMessage || !data) return;
    const timeout = window.setTimeout(() => setSuccessMessage(""), 5000);
    return () => window.clearTimeout(timeout);
  }, [successMessage, data]);

  function createTermListForTable(listOfterms: TsTerm[]) {
    if (!data) {
      return;
    }
    let baseUrl = process.env.REACT_APP_PROJECT_SUB_PATH + "/ontologies/";
    let dataForTable = [];
    listOfterms = listOfterms.slice(page * size, page * size + size);
    for (let term of listOfterms) {
      let DeleteBtn = <TermRemovalAction key={term.id} onConfirm={() => removeTerm(term.iri)} />;
      if (
        !appContext.userTermsets.find((tset) => tset.id === data.id) ||
        !appContext.user
      ) {
        DeleteBtn = <i></i>;
      }

      let termTreeUrl =
        baseUrl +
        encodeURIComponent(term.ontologyId) +
        "/terms?iri=" +
        encodeURIComponent(term.iri);
      let annotation = term.annotation;
      let termMap = new Map<string, any>();
      termMap.set("shortForm", { value: term.shortForm, valueLink: "" });
      termMap.set("label", { value: term.label, valueLink: termTreeUrl });
      termMap.set("decs", {
        value:
          term.definition ?? term.annotation?.["definition"]?.value ?? "N/A",
        valueLink: "",
      });
      termMap.set("altTerm", {
        value: term.annotation["alternative label"]?.value ?? "N/A",
        valueLink: "",
      });
      if (term instanceof TsClass) {
        termMap.set("eqto", {
          value: TermLib.renderClassStructure(term, term.eqAxiom),
          valueLink: "",
          valueIsHtml: false,
        });
        termMap.set("subclass", {
          value: TermLib.renderClassStructure(term, term.subClassOf),
          valueLink: "",
          valueIsHtml: false,
        });
      } else {
        termMap.set("eqto", { value: "", valueLink: "", valueIsHtml: true });
        termMap.set("subclass", {
          value: "",
          valueLink: "",
          valueIsHtml: true,
        });
      }
      termMap.set("example", {
        value: term.annotation["example of usage"]?.value ?? "N/A",
        valueLink: "",
      });
      termMap.set("seealso", {
        value: term.annotation["seeAlso"]?.value ?? "N/A",
        valueLink: "",
      });
      termMap.set("contrib", { value: term.contributors, valueLink: "" });
      termMap.set("comment", {
        value: term.annotation["comment"]?.value ?? "N/A",
        valueLink: "",
      });
      termMap.set("action", { value: DeleteBtn, valueLink: "" });

      dataForTable.push(termMap);
    }
    setRowDataForTable(dataForTable);
    //props.setTableIsLoading(false);
  }

  function searchInputChangeHandler(e: React.ChangeEvent<HTMLInputElement>) {
    if (!data) {
      return;
    }
    let query = e.target.value;
    if (query) {
      let selectedTerms = data.terms.filter((t: TsTerm) => {
        if (t.label.toLowerCase().includes(query.toLowerCase())) {
          return true;
        }
        return false;
      });
      createTermListForTable(selectedTerms);
      setTotalTermsCount(selectedTerms.length);
    } else {
      createTermListForTable(data.terms);
      setTotalTermsCount(data.terms.length);
    }
  }

  async function downloadJsonOnClick() {
    if (!data) {
      return;
    }
    const jsonFile = JSON.stringify(data.terms.map((tsterm) => tsterm.term));
    await Toolkit.downloadJsonFile(data.name + "_terms.json", jsonFile);
  }

  async function downloadCsvOnClick() {
    if (!data) {
      return;
    }
    let rows = [];
    let headers = [];
    for (let col of tableColumns) {
      if (col.id !== "action") {
        headers.push(col.text);
      }
    }
    rows.push(headers);
    for (let term of data.terms) {
      let annotation = term.annotation;
      let row = [];
      row.push(escapeForCSV(term["shortForm"]));
      row.push(escapeForCSV(term.label));
      row.push(
        escapeForCSV(
          term.definition ?? term.annotation?.["definition"]?.value ?? "N/A",
        ),
      );
      row.push(
        escapeForCSV(term.annotation["alternative label"]?.value ?? "N/A"),
      );
      if (term instanceof TsClass) {
        row.push(
          escapeForCSV(TermLib.classStructureToText(term.subClassOf) || "N/A"),
        );
        row.push(
          escapeForCSV(TermLib.classStructureToText(term.eqAxiom) || "N/A"),
        );
      } else {
        row.push(escapeForCSV("N/A"));
        row.push(escapeForCSV("N/A"));
      }
      row.push(
        escapeForCSV(term.annotation["example of usage"]?.value ?? "N/A"),
      );
      row.push(escapeForCSV(term.annotation["seeAlso"]?.value ?? "N/A"));
      row.push(escapeForCSV(term.contributors));
      row.push(escapeForCSV(term.annotation["comment"]?.value ?? "N/A"));
      rows.push(row);
    }
    let csvContent =
      "data:text/csv;charset=utf-8," + rows.map((e) => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", data.name + "_terms.csv");
    document.body.appendChild(link);
    link.click();
  }

  async function removeTerm(termId: string): Promise<boolean> {
    try {
      if (!data) {
        return false;
      }
      const removed = await removeTermFromSet(data.id, termId);
      if (removed) {
        setDataLoaded(false);
        data.terms = data.terms.filter((term) => term.iri !== termId);
        appContext.setUserTermsets(appContext.userTermsets.map((termset) => {
          if (termset.id === data.id) termset.terms = data.terms;
          return termset;
        }));
        createTermListForTable(data.terms);
        setTotalTermsCount(data.terms.length);
      }
      return removed;
    } catch {
      return false;
    }
  }

  function escapeForCSV(value: any) {
    if (value == null) return "";
    const str = String(value);
    if (/[,"\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  useEffect(() => {
    if (dataLoaded) {
      return;
    }
    if (data) {
      setDataLoaded(true);
      createTermListForTable(data.terms);
      setTotalTermsCount(data.terms.length);
    }
  }, [data, page, size]);

  useEffect(() => {
    if (data) {
      createTermListForTable(data.terms);
    }
  }, [page, size]);

  function renderTermsetSearchControl() {
    return (
      <div className="col-sm-3 termset-table-action-item">
        <label htmlFor="search-input-for-termset" className="visually-hidden">
          Filter terms by label keyword
        </label>
        <input
          className={"form-control search-input-termset"}
          type={"text"}
          id={"search-input-for-termset"}
          onChange={searchInputChangeHandler}
          placeholder="Filter terms by label keyword..."
        />
      </div>
    );
  }

  function renderTermsetActionBar() {
    return (
      <>
        <div className="col-sm-3 termset-table-action-item">
          <DropDown
            options={PAGE_SIZES_FOR_DROPDOWN}
            dropDownId="list-result-per-page"
            containerClass="result-per-page-dropdown-container"
            dropDownTitle="size"
            dropDownValue={size}
            dropDownChangeHandler={(e: React.ChangeEvent<HTMLInputElement>) => {
              setSize(parseInt(e.currentTarget.value));
            }}
          />
        </div>
        <div className="col-sm-3 termset-table-action-item termset-table-pagination-container">
          <Pagination
            clickHandler={(newPage: string) => {
              setPage(parseInt(newPage) - 1);
            }}
            count={Math.ceil(totalTermsCount / size)}
            initialPageNumber={page + 1}
          />
        </div>
        <div className="col-sm-12 number-of-result-text-container">
          <b>
            {(totalTermsCount !== 0 ? page * size + 1 : 0) +
              " - " +
              ((page + 1) * size < totalTermsCount
                ? (page + 1) * size
                : totalTermsCount) +
              " of " +
              totalTermsCount +
              " terms"}
          </b>
        </div>
      </>
    );
  }

  if (process.env.REACT_APP_TERMSET_FEATURE !== "true") {
    return "";
  }

  if (!data && !isError) {
    return (
      <div className="justify-content-center ontology-page-container termset-loading-container">
        <div className="isLoading"></div>
      </div>
    );
  } else if (!data && isError) {
    return (
      <div className="justify-content-center ontology-page-container">
        <NotFoundErrorPage />
      </div>
    );
  }

  return (
    <div className="justify-content-center ontology-page-container">
      <div className="tree-view-container list-container">
        {successMessage && (
          <AlertBox
            type="success"
            message={successMessage}
            alertColumnClass="col-12"
            role="status"
          />
        )}
        <div className="row">
          <div className="col-6">
            <Link
              className="btn-secondary p-1 text-white"
              to={
                process.env.REACT_APP_PROJECT_SUB_PATH +
                (from !== "browse" ? "/mytermsets" : "/termsets")
              }
            >
              <i className="bi bi-arrow-left mr-1"></i>
              termset list
            </Link>
          </div>
        </div>
        <br />
        <div className="row bg-white p-2 rounded termset-detail-header">
          <div className="col-sm-8">
            <div className="d-flex flex-row gap-2">
              <p className="fs-4 fw-bold mb-0">{data ? data.name : ""}</p>
              {appContext.userTermsets.find((tset) => tset.id === data?.id) && (
                <span className="visibility-tag">
                  {data ? data.visibility : ""}
                </span>
              )}
            </div>
            <small>
              {data
                ? data.created_at.split("T")[0] + " by " + data.creator_name
                : ""}
            </small>
            <p className="mt-2">{data ? data.description : ""}</p>
          </div>
          <div className="col-sm-4">
            <div className="d-flex flex-row flex-wrap gap-2 justify-content-end termset-action-bar">
              <div>
                <button
                  className="btn-secondary text-white borderless-btn"
                  onClick={downloadJsonOnClick}
                >
                  <i className="bi bi-download ms-1"></i>
                  JSON
                </button>
              </div>
              <div>
                <button
                  className="btn-secondary text-white borderless-btn"
                  onClick={downloadCsvOnClick}
                >
                  <i className="bi bi-download ms-1"></i>
                  CSV
                </button>
              </div>
              {appContext.user && data?.can_edit && (
                <>
                  <div>
                    <AddTermModal
                      termset={data ?? undefined}
                      modalId={"add-term-modal"}
                    ></AddTermModal>
                  </div>
                  <div>
                    <Link
                      className="btn borderless-btn termset-card-action-btn"
                      to={CommonUrlFactory.getTermsetEditUrl(data.id, from)}
                      aria-label="Edit termset"
                      title="Edit termset"
                    >
                      <i className="fa fa-edit fa-borderless edit-termset-icon" aria-hidden="true"></i>
                    </Link>
                  </div>
                  <div>
                    <DeleteModal
                      modalId={data.id}
                      callHeaders={getTsPluginHeaders({ withAccessToken: true })}
                      deleteEndpoint={process.env.REACT_APP_MICRO_BACKEND_ENDPOINT + "/term_set/delete/" + data.id + "/"}
                      afterDeleteRedirectUrl={(process.env.REACT_APP_PROJECT_SUB_PATH || "") + (from === "browse" ? "/termsets" : "/mytermsets")}
                      method="DELETE"
                      btnText={<><i className="fa fa-close fa-borderless" aria-hidden="true"></i><span className="visually-hidden">Delete termset</span></>}
                      btnClass="extra-sm-btn ml-2"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        <br />
        <br />
        <div className="row class-list-tablle-holder termset-detail-table-panel">
          <TermTable
            columns={tableColumns}
            terms={rowDataForTable}
            tableIsLoading={isLoading}
            controlsAfterColumnVisibility={renderTermsetSearchControl()}
            controlsAfterColumnTags={renderTermsetActionBar()}
            setTableIsLoading={() => {}}
          />
        </div>
      </div>
    </div>
  );
};

export default TermSetPage;
