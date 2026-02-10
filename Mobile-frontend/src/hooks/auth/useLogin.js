import { useMutation } from "@tanstack/react-query";

import { loginUser } from "../../api/authApi";

import { saveToken } from "../../utils/secureStore";
// import * as SecureStore from "expo-secure-store";

export const useLogin = () => {
  return useMutation({
    mutationFn: loginUser,

    // When login succeeds

    onSuccess: async (data) => {
      // await SecureStore.deleteItemAsync("token"); this was fixing an error
      await saveToken(data.token);

      console.log("Logged in ✔", data);
    },

    onError: (error) => {
      console.log("Login error:", error?.response?.data);
    },
  });
};
