
import axios from "axios";

const AxiosConfig = async (method, url, data, headers) => {
  try {
    return await axios({ method, url, data, headers })
      .then((res) => {
        return res;
      })
      .catch((err) => {
        return err;
      });
  } catch (error) {
    console.log(error);
  }
};

export default AxiosConfig;
