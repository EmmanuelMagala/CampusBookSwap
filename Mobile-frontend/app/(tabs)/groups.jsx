import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
  RefreshControl,
  KeyboardAvoidingView, // Added for Modal typing
  Platform,             // Added for OS check
  ScrollView,           // Added for Modal scrolling
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import axios from "axios";
import { GROUPS_API } from "../../constants/API";
import { getToken } from "../../src/utils/secureStore";

const Groups = () => {
  const [groups, setGroups] = useState([]); 
  const [myGroupIds, setMyGroupIds] = useState(new Set()); 
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");
  const [creating, setCreating] = useState(false);
  const [joiningId, setJoiningId] = useState(null); 

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      const token = await getToken();
      const [allGroupsRes, myGroupsRes] = await Promise.all([
        axios.get(GROUPS_API.list, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(GROUPS_API.myGroups, { headers: { Authorization: `Bearer ${token}` } })
      ]);

      setGroups(allGroupsRes.data);
      const myIds = new Set(myGroupsRes.data.map(g => g.id));
      setMyGroupIds(myIds);
      
    } catch (error) {
      console.error("Error loading groups:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) return;

    setCreating(true);
    try {
      const token = await getToken();
      const response = await axios.post(
        GROUPS_API.create,
        { name: groupName, description: groupDesc },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setGroups((prev) => [response.data.group, ...prev]);
      setMyGroupIds((prev) => new Set(prev).add(response.data.group.id));
      
      setModalVisible(false);
      setGroupName("");
      setGroupDesc("");
      Alert.alert("Success", "Group created!");
    } catch (error) {
      Alert.alert("Error", "Failed to create group");
    } finally {
      setCreating(false);
    }
  };

  const handleJoinGroup = async (group) => {
    setJoiningId(group.id);
    try {
      const token = await getToken();
      await axios.post(
        GROUPS_API.join(group.id),
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMyGroupIds((prev) => new Set(prev).add(group.id));
    } catch (error) {
      console.error("Join error:", error);
      Alert.alert("Error", "Could not join group");
    } finally {
      setJoiningId(null);
    }
  };

  const openChat = (group) => {
    router.push({
      pathname: "/chatWindow",
      params: {
        groupId: group.id,
        groupName: group.name,
        isGroup: "true", 
      },
    });
  };

  const renderGroupItem = ({ item }) => {
    const isMember = myGroupIds.has(item.id);
    const isJoining = joiningId === item.id;

    return (
      <View className="flex-row items-center px-4 py-4 border-b border-gray-100 bg-white">
        <View className="w-12 h-12 rounded-xl bg-orange-50 justify-center items-center mr-3 border border-orange-100">
          <Ionicons name="people" size={24} color="#FFB730" />
        </View>

        <View className="flex-1 mr-2">
          <Text className="text-base font-bold text-gray-800">{item.name}</Text>
          <Text className="text-sm text-gray-500" numberOfLines={1}>
            {item.description || "No description"}
          </Text>
        </View>

        {isMember ? (
          <TouchableOpacity
            className="bg-[#FFB730] px-4 py-2 rounded-full"
            onPress={() => openChat(item)}
          >
            <Text className="text-white font-semibold text-xs">Chat</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            className="border border-[#FFB730] px-4 py-2 rounded-full"
            onPress={() => handleJoinGroup(item)}
            disabled={isJoining}
          >
            {isJoining ? (
              <ActivityIndicator size="small" color="#FFB730" />
            ) : (
              <Text className="text-[#FFB730] font-semibold text-xs">Join</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header (Fixed at top) */}
      <View className="px-4 py-4 border-b border-gray-200 flex-row justify-between items-center bg-white z-10">
        <Text className="text-2xl font-bold text-gray-800">Groups</Text>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          className="w-10 h-10 rounded-full bg-[#FFB730] justify-center items-center shadow-sm"
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* SCROLLABLE LIST */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#FFB730" />
        </View>
      ) : (
        <FlatList
          data={groups}
          renderItem={renderGroupItem}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#FFB730"]} />
          }
          // IMPORTANT: This adds padding at the bottom so the last item isn't cut off
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center py-20 px-10">
              <Ionicons name="people-outline" size={50} color="#ccc" />
              <Text className="text-gray-400 mt-2">No groups found</Text>
            </View>
          }
        />
      )}

      {/* Create Modal (With Keyboard Avoidance) */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1 justify-center items-center bg-black/50"
        >
          <View className="bg-white rounded-2xl w-[85%] p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xl font-bold">Create Group</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <Text className="text-gray-600 mb-1">Name</Text>
            <TextInput
              className="border border-gray-300 rounded-lg px-3 py-2 mb-4"
              value={groupName}
              onChangeText={setGroupName}
              placeholder="e.g. Physics Study"
            />

            <Text className="text-gray-600 mb-1">Description</Text>
            <TextInput
              className="border border-gray-300 rounded-lg px-3 py-2 mb-6 h-20"
              value={groupDesc}
              onChangeText={setGroupDesc}
              placeholder="Brief description..."
              multiline
              textAlignVertical="top"
            />

            <TouchableOpacity
              className="bg-[#FFB730] py-3 rounded-lg"
              onPress={handleCreateGroup}
              disabled={creating}
            >
              {creating ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white text-center font-bold">Create</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

export default Groups;