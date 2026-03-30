import { View } from "react-native";
import React from "react";
import { Tabs, Redirect } from "expo-router";
import { useAuth } from "@clerk/clerk-expo";
import Entypo from "@expo/vector-icons/Entypo";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import Ionicons from "@expo/vector-icons/Ionicons";
import AntDesign from "@expo/vector-icons/AntDesign";
import FontAwesome from "@expo/vector-icons/FontAwesome";

const TabsLayout = () => {
  const { isSignedIn } = useAuth();

  if (!isSignedIn) {
    return <Redirect href="/" />;
  }

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: "#FFB730",
          tabBarInactiveTintColor: "#817F7F",
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            headerTitle: "Home",
            title: "Home",
            headerShown: false,
            tabBarIcon: ({ color }) => (
              <Entypo name="home" size={28} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="myBooks"
          options={{
            headerTitle: "Add a Book",
            title: "My Books",
            headerShown: false,
            tabBarIcon: ({ color, focused }) =>
              focused ? (
                <FontAwesome6 name="book-open" size={24} color={color} />
              ) : (
                <FontAwesome name="book" size={24} color={color} />
              ),
          }}
        />

        <Tabs.Screen
          name="groups"
          options={{
            headerTitle: "Groups",
            title: "Groups",
            tabBarIcon: ({ color }) => (
              <MaterialIcons name="groups-2" size={32} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="chats"
          options={{
            headerTitle: "Chats",
            title: "Chats",
            tabBarIcon: ({ color }) => (
              <Ionicons name="chatbubbles" size={28} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="settings"
          options={{
            headerTitle: "Settings",
            title: "Settings",
            tabBarIcon: ({ color }) => (
              <AntDesign name="setting" size={28} color={color} />
            ),
          }}
        />
      </Tabs>
    </View>
  );
};

export default TabsLayout;
