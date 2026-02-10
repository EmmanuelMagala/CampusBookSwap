import { View, Text, TouchableOpacity, Linking } from "react-native";
import { useAuth } from "../src/context/AuthContext";
import { usePathname } from "expo-router";

export default function SuspendedOverlay() {
  const { isSuspended, user } = useAuth();
  const pathname = usePathname();

  // Allow access to settings / profile
  if (!isSuspended || pathname.includes("settings")) return null;

  const handleContactAdmin = () => {
    const adminEmail = "tester1@gmail.com"; // 🔁 replace with real email
    const subject = "Account Suspended – Assistance Request";
    const body = `Hello Admin,

My account appears to be suspended.

User details:
Email: ${user?.email || "N/A"}
Username: ${user?.username || "N/A"}

Please assist.

Thank you.`;

    const mailtoUrl = `mailto:${adminEmail}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    Linking.openURL(mailtoUrl);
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
