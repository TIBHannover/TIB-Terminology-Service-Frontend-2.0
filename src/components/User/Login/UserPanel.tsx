import { useContext, useState } from "react";
import { AppContext } from "../../../context/AppContext";
import Auth from "../../../Libs/AuthLib";
import Login from "./TS/Login";
import { Link } from "react-router-dom";
import Dropdown from "react-bootstrap/Dropdown";
import Modal from "react-bootstrap/Modal";
import CommonUrlFactory from "../../../UrlFactory/CommonUrlFactory";

const UserPanel = (props) => {
  const appContext = useContext(AppContext);
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false);

  if (process.env.REACT_APP_AUTH_FEATURE !== "true") {
    return null;
  }

  return (
    <span>
      {!appContext.user && <Login isModal={props.isModal} />}
      {appContext.user && (
        <Dropdown>
          <Dropdown.Toggle
            className="btn btn-secondary user-profile-dropdown stour-login-in-header mt-3"
            type="button"
            id="userProfileDropdown"
          >
            {appContext.user.fullName}
          </Dropdown.Toggle>
          <Dropdown.Menu>
            <Dropdown.Item
              as={Link}
              className="user-panel-item"
              to={CommonUrlFactory.getProfileUrl()}
            >
              My Profile
            </Dropdown.Item>
            <Dropdown.Item
              as={Link}
              className="user-panel-item"
              to={process.env.REACT_APP_PROJECT_SUB_PATH + "/mycollections"}
            >
              Ontology Collection
            </Dropdown.Item>
            {process.env.REACT_APP_TERMSET_FEATURE === "true" && (
              <Dropdown.Item
                as={Link}
                className="user-panel-item"
                to={process.env.REACT_APP_PROJECT_SUB_PATH + "/mytermsets"}
              >
                My Termsets
              </Dropdown.Item>
            )}
            {localStorage.getItem("authProvider") === "github" &&
              process.env.REACT_APP_GITHUB_ISSUE_REQUEST_FEATURE === "true" && (
                <Dropdown.Item
                  as={Link}
                  className="user-panel-item"
                  to={
                    process.env.REACT_APP_PROJECT_SUB_PATH +
                    "/submitedIssueRequests"
                  }
                >
                  Issue Requests
                </Dropdown.Item>
              )}
            {appContext.isUserSystemAdmin && (
              <>
                <Dropdown.Divider />
                <Dropdown.Item
                  as={Link}
                  className="user-panel-item"
                  to={CommonUrlFactory.getAdminPanelUrl()}
                >
                  Admin panel
                </Dropdown.Item>
              </>
            )}
            {appContext.isUserSystemAdmin && (
              <Dropdown.Item
                as={Link}
                className="user-panel-item"
                to={process.env.REACT_APP_PROJECT_SUB_PATH + "/reports"}
              >
                {`Reports (${appContext.reportsListForAdmin.length})`}
              </Dropdown.Item>
            )}
            <Dropdown.Item
              className="user-panel-item"
              onClick={() => setShowLogoutConfirmation(true)}
            >
              Logout
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      )}
      {appContext.user && (
        <Modal show={showLogoutConfirmation} onHide={() => setShowLogoutConfirmation(false)} aria-labelledby="logout-confirmation-title">
          <Modal.Header closeButton>
            <Modal.Title id="logout-confirmation-title">Confirm logout</Modal.Title>
          </Modal.Header>
          <Modal.Body>Are you sure you want to log out?</Modal.Body>
          <Modal.Footer>
            <button type="button" className="btn btn-secondary" autoFocus onClick={() => setShowLogoutConfirmation(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => {
              setShowLogoutConfirmation(false);
              Auth.runLogout();
            }}>
              Logout
            </button>
          </Modal.Footer>
        </Modal>
      )}
    </span>
  );
};

export default UserPanel;
