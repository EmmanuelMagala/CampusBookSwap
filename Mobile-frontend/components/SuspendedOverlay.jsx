import { useAuth } from "@clerk/clerk-expo";
import { useQuery } from "@tanstack/react-query";
import { View, Text, TouchableOpacity, Linking } from "react-native";
import { usePathname } from "expo-router";
import { getMe } from "../src/api/authApi";
import { authStore } from "../src/context/authStore";

export default function SuspendedOverlay() {
  const pathname = usePathname();
  const { isLoaded, isSignedIn } = useAuth();
  const isSuspended = authStore((state) => state.isSuspended);

  useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const currentUser = await getMe();

      if (currentUser && typeof currentUser.is_active === "boolean") {
        authStore.setState({
          isSuspended: currentUser.is_active === false,
        });
      }

      return currentUser;
    },
    enabled: isLoaded && isSignedIn,
    retry: false,
    staleTime: 1000 * 60 * 2,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    refetchInterval: false,
    onError: () => {},
  });

  if (
    !isLoaded ||
    !isSignedIn ||
    !isSuspended ||
    pathname.includes("settings")
  ) {
    return null;
  }

  const handleContactAdmin = () => {
    const adminEmail = "emmanuelmagala6+admin@gmail.com";
    const subject = "Account Suspended – Assistance Request";
    const body = `Hello Admin,\n\nMy account has been suspended.\n\nPlease assist.\n\nThank you.`;
    Linking.openURL(
      `mailto:${adminEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    );
  };

  return (
    <View className="absolute inset-0 z-[9999] bg-black/85 items-center justify-center px-6">
      <View className="bg-white rounded-2xl p-6 w-[90%] items-center">
        <Text className="mb-2 text-xl font-bold text-gray-900">
          Account Suspended
        </Text>

        <Text className="mb-5 text-center text-gray-600">
          Your account has been suspended.{"\n"}
          Please contact the administrator.
        </Text>

        <TouchableOpacity
          onPress={handleContactAdmin}
          className="px-6 py-3 bg-blue-600 rounded-lg"
        >
          <Text className="text-base font-semibold text-white">
            Contact Admin
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
