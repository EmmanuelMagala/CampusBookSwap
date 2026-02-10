import { useMutation } from "@tanstack/react-query";
import { signupUser } from "../../api/authApi";
import { saveToken } from "../../utils/secureStore";

export const useSignup = () => {
  return useMutation({
    mutationFn: signupUser,

    onSuccess: async (data) => {
      // Save token automatically
      await saveToken(data.token);

      console.log("Signup successful");
    },

    onError: (error) => {
      console.log("Signup error:", error.response?.data);
      throw error;
    },
  });
};


