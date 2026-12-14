import { useState, useEffect, useContext } from "react";
import AddCollection from "./AddCollection";
import { fetchCollectionList } from "../../../api/userCollection";
import Toolkit from "../../../Libs/Toolkit";
import { AppContext } from "../../../context/AppContext";
import { storeUserSettings } from "../../../api/user";
import { DeleteModal } from "../../common/DeleteModal/DeleteModal";
import { getTsPluginHeaders } from "../../../api/header";
import OntologyApi from "../../../api/ontology";
import SwitchButton from "../../common/SwitchButton/SwitchButton";
import { CollectionDataResponse } from "../../../api/types/collectionTypes";
import "../../layout/termset.css";

type OntologySelectionOption = {
  text: string;
  id: string;
};

const UserCollection = () => {
  const appContext = useContext(AppContext);

  const [collections, setCollections] = useState<CollectionDataResponse[]>([]);
  const [keyword, setKeyword] = useState("");
  const [ontologiesListForSelection, setOntologiesListForSelection] = useState<
    OntologySelectionOption[]
  >([]);

  async function fetchCollections() {
    const collections = await fetchCollectionList();
    setCollections(Toolkit.sortListOfObjectsByKey(collections, "created_at"));
  }

  async function loadOntologiesForSelection() {
    let ontologyApi = new OntologyApi({});
    let ontologyList = await ontologyApi.fetchOntologyList();
    let ontologySelectionList: OntologySelectionOption[] = [];
    for (let ontology of ontologyList) {
      let opt = { text: "", id: "" };
      opt["text"] = ontology.preferredPrefix;
      opt["id"] = ontology.ontologyId;
      ontologySelectionList.push(opt);
    }
    setOntologiesListForSelection(ontologySelectionList);
  }

  async function handleCollectionCheckboxChange(
    event: React.MouseEvent<HTMLInputElement>,
  ) {
    let targetId = event.currentTarget.dataset.id;
    let isChecked = event.currentTarget.checked;
    let selectedCollection = Toolkit.getObjectInListIfExist(
      collections,
      "id",
      parseInt(targetId as string),
    ) as CollectionDataResponse;
    let contextObject = {
      title: selectedCollection["title"],
      ontology_ids: selectedCollection["ontology_ids"],
    };
    let userSttings = { ...appContext.userSettings };
    if (isChecked) {
      userSttings.activeCollection = contextObject;
      userSttings.userCollectionEnabled = true;
    } else {
      userSttings.activeCollection = { title: "", ontology_ids: [] };
      userSttings.userCollectionEnabled = false;
    }
    appContext.setUserSettings(userSttings);
    await storeUserSettings(userSttings as any);
  }

  async function disableTheDeletedCollection(
    collection: CollectionDataResponse,
  ) {
    if (
      appContext.userSettings.activeCollection["title"] === collection["title"]
    ) {
      let userSttings = { ...appContext.userSettings };
      userSttings.activeCollection = { title: "", ontology_ids: [] };
      userSttings.userCollectionEnabled = false;
      appContext.setUserSettings(userSttings);
      await storeUserSettings(userSttings as any);
    }
  }

  function collectionCheckboxIsChecked(collectionTitle: string) {
    if (appContext.userSettings.activeCollection["title"] === collectionTitle) {
      return true;
    }
    return false;
  }

  function renderCollections() {
    let list = [];
    let callHeader = getTsPluginHeaders({ withAccessToken: true });
    callHeader["Content-Type"] = "application/json";
    let redirectAfterDeleteEndpoint =
      process.env.REACT_APP_PROJECT_SUB_PATH + "/mycollections";
    let deleteEndpoint =
      process.env.REACT_APP_MICRO_BACKEND_ENDPOINT + "/collection/delete/";
    for (let collection of collections) {
      if (!(collection.title ?? "").toLowerCase().includes(keyword.toLowerCase())) {
        continue;
      }
      list.push(
        <div className="row termset-card-fade" key={collection.id}>
          <div className="col-sm-12 term-set-card">
            <div className="row">
              <div className="col-sm-6 fw-bold">
                <SwitchButton
                  id={"collectionCheckbox" + collection["id"]}
                  dataId={collection["id"]}
                  label={collection["title"]}
                  title="Enable or disable this collection globally across the site."
                  className="user-collection-checkbox"
                  onChange={handleCollectionCheckboxChange}
                  checked={collectionCheckboxIsChecked(collection["title"] ?? "")}
                />
              </div>
              <div className="col-sm-6 text-end">
                <AddCollection
                  editMode={true}
                  editBtnText={<i className="fa fa-edit fa-borderless edit-termset-icon" aria-hidden="true"></i>}
                  collectionToEdit={collection}
                  btnClass="borderless-btn termset-card-action-btn"
                  exstingCollectionList={collections}
                  ontologiesListForSelection={ontologiesListForSelection}
                />
                <DeleteModal
                  modalId={collection["id"] as string}
                  callHeaders={callHeader}
                  deleteEndpoint={deleteEndpoint + collection["id"] + "/"}
                  afterDeleteRedirectUrl={redirectAfterDeleteEndpoint}
                  afterDeleteProcess={disableTheDeletedCollection}
                  objectToDelete={collection}
                  method="DELETE"
                  btnText={<><i className="fa fa-close fa-borderless" aria-hidden="true"></i><span className="visually-hidden">Delete collection</span></>}
                  btnClass="extra-sm-btn ms-2 collection-delete-btn"
                />
              </div>
            </div>
            <div className="row">
              <div className="col-12 d-flex flex-column text-break">
                {collection.created_at && <small>{collection.created_at.split("T")[0]}</small>}
                {collection.description && <small>{collection.description}</small>}
                <small>Ontologies: {(collection.ontology_ids ?? []).join(", ")}</small>
              </div>
            </div>
          </div>
        </div>,
      );
    }
    return list;
  }

  useEffect(() => {
    fetchCollections();
    loadOntologiesForSelection();
  }, []);

  return (
    <>
      <p className="fs-2 fw-bold">My Collections</p>
      <div className="row mb-4">
        <div className="col-sm-10 ps-0">
          <input
            type="text"
            className="form-control ms-0"
            aria-label="Filter collection list"
            placeholder="Filter collection list ..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <div className="col-sm-2 text-end">
          <AddCollection
            btnClass="create-termset-btn"
            exstingCollectionList={collections}
            ontologiesListForSelection={ontologiesListForSelection}
          />
        </div>
      </div>
      {renderCollections()}
    </>
  );
};

export default UserCollection;
