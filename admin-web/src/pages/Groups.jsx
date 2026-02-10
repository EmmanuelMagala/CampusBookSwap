import Header from "../components/Header";
import { useState } from "react";
import {
  useAdminGroups,
  useAdminGroupMembers,
  useAdminGroupMessages,
} from "../hooks/useGroups";

export default function Groups() {
  const { data: groups, isLoading, error } = useAdminGroups();

  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [view, setView] = useState(null); // "members" | "messages"

  const { data: members } = useAdminGroupMembers(
    view === "members" ? selectedGroupId : null
  );

  const { data: messages } = useAdminGroupMessages(
    view === "messages" ? selectedGroupId : null
  );

  if (isLoading) {
    return (
      <div className="flex-1">
        <Header title="Groups" />
        <p>Loading groups...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1">
        <Header title="Groups" />
        <p className="text-red-500">Failed to load groups</p>
      </div>
    );
  }

  return (
    <div className="flex-1">
      <Header title="Groups" />

      {/* 📋 Groups List */}
      <div className="mt-4 space-y-4">
        {groups?.map((group) => (
          <div
            key={group.id}
            className="flex items-center justify-between p-4 bg-white rounded-lg shadow"
          >
            <div>
              <h3 className="text-lg font-semibold">{group.name}</h3>
              <p className="text-sm text-gray-500">{group.description}</p>
              <p className="mt-1 text-xs text-gray-400">
                Created by: {group.creator_username}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setSelectedGroupId(group.id);
                  setView("members");
                }}
                className="px-3 py-1 text-sm text-white bg-blue-500 rounded hover:bg-blue-600"
              >
                View Members
              </button>

              <button
                onClick={() => {
                  setSelectedGroupId(group.id);
                  setView("messages");
                }}
                className="px-3 py-1 text-sm text-white bg-green-500 rounded hover:bg-green-600"
              >
                View Messages
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* 👥 Members Section */}
      {view === "members" && members && (
        <div className="mt-8">
          <h2 className="mb-2 text-xl font-semibold">Group Members</h2>
          <ul className="bg-white divide-y rounded-lg shadow">
            {members.map((member) => (
              <li key={member.id} className="p-3">
                <p className="font-medium">{member.username}</p>
                <p className="text-sm text-gray-500">{member.email}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 💬 Messages Section */}
      {view === "messages" && messages && (
        <div className="mt-8">
          <h2 className="mb-2 text-xl font-semibold">Group Messages</h2>
          <ul className="overflow-y-auto bg-white divide-y rounded-lg shadow max-h-96">
            {messages.map((msg) => (
              <li key={msg.id} className="p-3">
                <p className="text-sm font-semibold">
                  {msg.username}{" "}
                  <span className="text-xs text-gray-400">
                    ({new Date(msg.created_at).toLocaleString()})
                  </span>
                </p>
                <p className="text-gray-700">{msg.content}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
