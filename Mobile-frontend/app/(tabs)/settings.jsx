import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  Switch,
  ActivityIndicator,
  Linking,
} from "react-native";
import React, { useState, useCallback } from "react";
import { useRouter, useFocusEffect } from "expo-router";
import { useClerk } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import axiosInstance from "../../src/utils/axiosInstance";
import { authStore } from "../../src/context/authStore";

const Settings = () => {
  const router = useRouter();
  const { signOut } = useClerk();

  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Logic: Fetch real data when screen loads
  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchData = async () => {
        try {
          const [profileRes, prefRes] = await Promise.all([
            axiosInstance.get("/api/settings/profile"),
            axiosInstance.get("/api/settings/preferences"),
          ]);
          if (isActive) {
            setUser(profileRes.data);
            setNotificationsEnabled(prefRes.data.notifications);
            setLoading(false);
          }
        } catch (_err) {
          if (isActive) setLoading(false);
        }
      };
      fetchData();
      return () => {
        isActive = false;
      };
    }, []),
  );

  const toggleNotifications = async (value) => {
    setNotificationsEnabled(value);
    try {
      await axiosInstance.put("/api/settings/preferences", {
        notifications: value,
      });
    } catch (err) {
      console.error("Sync failed");
    }
  };

  const handleLogout = async () => {
    authStore.setState({ isSuspended: false });
    await signOut();
    router.replace("/");
  };

  // Handle Support Email
  const handleContactSupport = async () => {
    const adminEmail = "admin@campusai.com"; // Replace with your actual admin email
    const subject = "Support Request";
    const url = `mailto:${adminEmail}?subject=${encodeURIComponent(subject)}`;

    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      console.log("Don't know how to open URI: " + url);
    }
  };

  // Reusable Component: Section Header
  const SectionHeader = ({ title }) => (
    <Text className="ml-4 mb-2 mt-6 text-xs font-bold uppercase text-gray-500">
      {title}
    </Text>
  );

  // Reusable Component: The Row Item
  const SettingItem = ({
    icon,
    title,
    onPress,
    value,
    isSwitch,
    isLast,
    color,
  }) => (
    <Pressable
      onPress={isSwitch ? () => toggleNotifications(!value) : onPress}
      className={`flex-row items-center justify-between p-4 ${
        !isLast ? "border-b border-gray-100" : ""
      }`}
    >
      <View className="flex-row items-center gap-3">
        <Ionicons name={icon} size={22} color={color || "#333"} />
        <Text className="text-base font-medium text-gray-900">{title}</Text>
      </View>

      {isSwitch ? (
        <Switch
          value={value}
          trackColor={{ false: "#767577", true: "#22c55e" }}
          thumbColor={"#fff"}
          onValueChange={toggleNotifications}
        />
      ) : (
        <Ionicons name="chevron-forward" size={20} color="#ccc" />
      )}
    </Pressable>
  );

  // Reusable Component: White Rounded Group Container
  const GroupContainer = ({ children }) => (
    <View className="mx-4 rounded-xl overflow-hidden bg-white">{children}</View>
  );

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* 1. Profile Section */}
      <View className="items-center py-8">
        {loading ? (
          <ActivityIndicator color="#000" />
        ) : (
          <View className="items-center">
            <Pressable
              onPress={() => router.push("/settings/edit-profile")}
              className="relative"
            >
              <Image
                source={
                  user?.avatar
                    ? { uri: user.avatar }
                    : require("../../assets/images/adaptive-icon.png")
                }
                className="w-24 h-24 rounded-full border-4 border-white"
              />
              <View className="absolute bottom-0 right-0 bg-blue-500 p-2 rounded-full border-2 border-white">
                <Ionicons name="pencil" size={14} color="white" />
              </View>
            </Pressable>

            <Text className="mt-3 text-xl font-bold text-gray-900">
              {user?.username || "User"}
            </Text>
            <Text className="text-sm text-gray-500">
              {user?.email || "No email"}
            </Text>
          </View>
        )}
      </View>

      {/* 2. Account Group */}
      <SectionHeader title="Account" />
      <GroupContainer>
        <SettingItem
          icon="person-outline"
          title="Edit Profile"
          onPress={() => router.push("/settings/edit-profile")}
        />
        <SettingItem
          icon="mail-outline"
          title="Change Email"
          onPress={() => router.push("/settings/change-email")}
        />
        <SettingItem
          icon="lock-closed-outline"
          title="Change Password"
          isLast
          onPress={() => router.push("/settings/change-password")}
        />
      </GroupContainer>

      {/* 3. Preferences Group (Now only Notifications) */}
      <SectionHeader title="Preferences" />
      <GroupContainer>
        <SettingItem
          icon="notifications-outline"
          title="Notifications"
          value={notificationsEnabled}
          isSwitch
          isLast // Added isLast because it's the only item now
        />
      </GroupContainer>

      {/* 4. Support Group */}
      <SectionHeader title="Support" />
      <GroupContainer>
        <SettingItem
          icon="headset-outline"
          title="Contact Support"
          onPress={handleContactSupport}
          isLast
        />
      </GroupContainer>

      {/* 5. Logout Button */}
      <View className="mt-8 mb-10 mx-4">
        <Pressable
          onPress={handleLogout}
          className="bg-red-500 p-4 rounded-xl items-center flex-row justify-center shadow-sm"
        >
          <Ionicons
            name="log-out-outline"
            size={24}
            color="white"
            style={{ marginRight: 8 }}
          />
          <Text className="text-white font-bold text-lg">Logout</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

export default Settings;
