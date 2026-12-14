import { useContext, useEffect, useState } from "react";
import { AppContext } from "../../context/AppContext";
import "../layout/termset.css";
import TermsetList from "./TermsetList";
import { getUserTermsetList } from "../../api/term_set";

const UserTermSetList = () => {
  const appContext = useContext(AppContext);
  const { user, setUserTermsets } = appContext;
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getUserTermsetList(user?.id)
      .then((termsets) => {
        if (active) setUserTermsets(termsets);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [user?.id, setUserTermsets]);

  if (process.env.REACT_APP_TERMSET_FEATURE !== "true") {
    return <></>;
  }

  return (
    <>
      <p className="fs-2 fw-bold">My termsets</p>
      <TermsetList
        termsets={appContext.userTermsets}
        redirectAfterDeleteEndpoint={"/mytermsets"}
        backBtnText="My termset list"
        from={"mytermsets"}
        isLoading={loading || appContext.userTermsetsLoading}
      />
    </>
  );
};

export default UserTermSetList;
