import { useEffect } from "react";

// The words on the browser's tab
const MetaData = ({ title }) => {
  useEffect(() => {
    document.title = title;
  }, [title]);
  return null;
};

export default MetaData;
