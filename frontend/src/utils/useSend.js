import { useCallback, useState } from "react";
import { toast } from "react-toastify";
import { reason } from "../axiosIn";

// Sends something to the shop and says what came of it. `busy` is true until there's an answer. Gives back the answer,
// or null when it went wrong. The page stays as it is then, so nobody has to type anything twice.
const useSend = () => {
  const [busy, setBusy] = useState(false);

  const send = useCallback(async (request, done) => {
    setBusy(true);
    try {
      const { data } = await request();
      if (done) toast.success(done);
      return data;
    } catch (err) {
      toast.error(reason(err));
      return null;
    } finally {
      setBusy(false);
    }
  }, []);

  return [send, busy];
};

export default useSend;
