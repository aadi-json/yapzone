import { useEffect, useState } from "react";
import {
  X,
  Users,
  ShieldCheck,
  Shield,
  User,
  Search,
  UserPlus,
  UserMinus,
  ArrowUp,
  ArrowDown,
  Loader2,
} from "lucide-react";

import {
  searchUsers,
  addGroupMember,
  removeGroupMember,
  promoteGroupMember,
  demoteGroupMember,
} from "../services/api";

function GroupDetailsModal({
  isOpen,
  onClose,
  activeChat,
  currentUser,
  onGroupUpdated = () => {},
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [loadingAction, setLoadingAction] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const members = activeChat?.members || [];

  const currentMembership = members.find(
    (member) => Number(member.user_id) === Number(currentUser?.id),
  );

  const currentRole = currentMembership?.role;

  const isAdmin = currentRole === "admin";
  const isModerator = currentRole === "moderator";

  const canManageMembers = isAdmin || isModerator;

  useEffect(() => {
    if (!isOpen || !searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        setSearching(true);
        setError("");

        const data = await searchUsers(searchQuery.trim());

        if (cancelled) return;

        const users = Array.isArray(data) ? data : data.results || [];

        const existingMemberIds = new Set(
          members.map((member) => Number(member.user_id)),
        );

        setSearchResults(
          users.filter(
            (user) =>
              Number(user.id) !== Number(currentUser?.id) &&
              !existingMemberIds.has(Number(user.id)),
          ),
        );
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to search users.");
        }
      } finally {
        if (!cancelled) {
          setSearching(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, isOpen, activeChat?.id, members, currentUser?.id]);

  if (!isOpen || !activeChat?.is_group) return null;

  const getRoleIcon = (role) => {
    if (role === "admin") return <ShieldCheck size={14} />;
    if (role === "moderator") return <Shield size={14} />;
    return <User size={14} />;
  };

  const getRoleStyle = (role) => {
    if (role === "admin") {
      return "bg-purple-500/10 text-purple-400 border-purple-500/20";
    }

    if (role === "moderator") {
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    }

    return "bg-white/5 text-gray-400 border-white/10";
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const runAction = async (key, action, getUpdate) => {
    try {
      setLoadingAction(key);
      setError("");
      setSuccess("");

      const result = await action();

      // Update the parent state immediately after API success
      if (getUpdate) {
        onGroupUpdated(getUpdate(result));
      }

      setSuccess("Group updated successfully.");
    } catch (err) {
      console.error("Group management error:", err);
      setError(err.message || "Unable to update group.");
    } finally {
      setLoadingAction(null);
    }
  };

  const handleAddMember = (user) => {
    runAction(`add-${user.id}`, async () => {
      await addGroupMember(activeChat.id, user.id);

      setSearchQuery("");
      setSearchResults([]);
    });
  };

  const handleRemoveMember = (member) => {
    if (!window.confirm(`Remove ${member.username} from this group?`)) {
      return;
    }

    runAction(`remove-${member.user_id}`, () =>
      removeGroupMember(activeChat.id, member.user_id),
    );
  };

  const handlePromote = (member) => {
    runAction(`promote-${member.user_id}`, () =>
      promoteGroupMember(activeChat.id, member.user_id),
    );
  };

  const handleDemote = (member) => {
    runAction(`demote-${member.user_id}`, () =>
      demoteGroupMember(activeChat.id, member.user_id),
    );
  };

  return (
    <div
      onClick={onClose}
      style={{ padding: "16px" }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm sm:p-6"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        style={{ backgroundColor: "#10101a" }}
        className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-white/10 shadow-2xl"
      >
        {/* HEADER */}
        <div
          style={{ padding: "18px 20px" }}
          className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 sm:px-6 sm:py-5"
        >
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-white">
              Group Details
            </h2>

            <p
              style={{ marginTop: "4px" }}
              className="truncate text-xs text-gray-400"
            >
              Information about this group
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close group details"
            style={{ padding: "8px" }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-gray-400 transition hover:bg-white/10 hover:text-white active:scale-95"
          >
            <X size={20} />
          </button>
        </div>

        {/* SCROLLABLE CONTENT */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {/* GROUP INFORMATION */}
          <div
            style={{ padding: "24px 20px" }}
            className="flex flex-col items-center border-b border-white/10 text-center sm:px-6 sm:py-7"
          >
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-2xl font-bold text-white shadow-lg shadow-purple-500/20 sm:h-20 sm:w-20 sm:text-3xl">
              {activeChat.name?.charAt(0).toUpperCase()}
            </div>

            <h3
              style={{ marginTop: "14px" }}
              className="max-w-full break-words text-lg font-semibold text-white sm:text-xl"
            >
              {activeChat.name}
            </h3>

            <div
              style={{ marginTop: "8px", gap: "8px" }}
              className="flex items-center justify-center text-sm text-gray-400"
            >
              <Users size={16} className="shrink-0" />

              <span>
                {members.length} {members.length === 1 ? "member" : "members"}
              </span>
            </div>
          </div>

          {/* ERROR AND SUCCESS */}
          {(error || success) && (
            <div
              style={{ margin: "14px 20px 0", padding: "10px 12px" }}
              className={`rounded-xl text-xs ${
                error
                  ? "border border-red-500/20 bg-red-500/10 text-red-400"
                  : "border border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
              }`}
            >
              {error || success}
            </div>
          )}

          {/* ADD MEMBERS */}
          {canManageMembers && (
            <div
              style={{ padding: "20px" }}
              className="border-b border-white/10 sm:px-6"
            >
              <h3
                style={{ marginBottom: "12px", gap: "8px" }}
                className="flex items-center text-sm font-semibold text-white"
              >
                <UserPlus size={16} className="shrink-0 text-purple-400" />
                Add Members
              </h3>

              <div className="relative">
                <Search
                  size={16}
                  style={{ left: "12px" }}
                  className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search users..."
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.05)",
                    paddingTop: "10px",
                    paddingBottom: "10px",
                    paddingLeft: "38px",
                    paddingRight: "38px",
                  }}
                  className="w-full rounded-xl border border-white/10 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500/60"
                />

                {searching && (
                  <Loader2
                    size={16}
                    style={{ right: "12px" }}
                    className="absolute top-1/2 -translate-y-1/2 animate-spin text-purple-400"
                  />
                )}
              </div>

              {searchResults.length > 0 && (
                <div
                  style={{
                    marginTop: "10px",
                    gap: "8px",
                    display: "flex",
                    flexDirection: "column",
                  }}
                  className="max-h-36 overflow-y-auto"
                >
                  {searchResults.map((user) => (
                    <div
                      key={user.id}
                      style={{
                        padding: "9px 12px",
                        gap: "8px",
                        backgroundColor: "rgba(255, 255, 255, 0.02)",
                      }}
                      className="flex items-center justify-between rounded-xl border border-white/5 transition hover:bg-white/[0.04]"
                    >
                      <span className="truncate text-sm text-white">
                        {user.username}
                      </span>

                      <button
                        type="button"
                        disabled={loadingAction !== null}
                        onClick={() => handleAddMember(user)}
                        style={{ padding: "7px 12px", gap: "6px" }}
                        className="flex shrink-0 items-center rounded-lg bg-purple-600 text-xs font-semibold text-white transition hover:bg-purple-500 active:scale-95 disabled:opacity-50"
                      >
                        {loadingAction === `add-${user.id}` ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <UserPlus size={13} />
                        )}
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {searchQuery.trim() &&
                !searching &&
                searchResults.length === 0 &&
                !error && (
                  <p
                    style={{ marginTop: "10px" }}
                    className="text-xs text-gray-400"
                  >
                    No available users found.
                  </p>
                )}
            </div>
          )}

          {/* MEMBERS */}
          <div style={{ padding: "20px" }} className="sm:px-6 sm:py-5">
            <div
              style={{ marginBottom: "14px" }}
              className="flex items-center justify-between gap-2"
            >
              <h3 className="text-sm font-semibold text-white">
                Group Members
              </h3>

              <span className="shrink-0 text-xs text-gray-400">
                {members.length} total
              </span>
            </div>

            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
              className="max-h-[300px] overflow-y-auto pr-0.5 sm:pr-1"
            >
              {members.length > 0 ? (
                members.map((member) => {
                  const isCurrentUser =
                    Number(member.user_id) === Number(currentUser?.id);

                  const isAdminMember = member.role === "admin";
                  const isModeratorMember = member.role === "moderator";

                  const canRemove =
                    canManageMembers && !isCurrentUser && !isAdminMember;

                  const canPromote = isAdmin && member.role === "member";

                  const canDemote = isAdmin && isModeratorMember;

                  return (
                    <div
                      key={member.user_id}
                      style={{
                        padding: "12px",
                        gap: "10px",
                        backgroundColor: "rgba(255, 255, 255, 0.02)",
                      }}
                      className="flex flex-wrap items-center justify-between rounded-xl border border-white/5 transition hover:bg-white/[0.04] sm:flex-nowrap sm:gap-3"
                    >
                      {/* MEMBER INFORMATION */}
                      <div
                        style={{ gap: "12px" }}
                        className="flex min-w-0 flex-1 items-center"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500/30 to-indigo-500/30 font-semibold text-purple-300">
                          {member.username?.charAt(0).toUpperCase()}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div
                            style={{ gap: "8px" }}
                            className="flex min-w-0 items-center"
                          >
                            <p className="truncate text-sm font-medium text-white">
                              {member.username}
                            </p>

                            {isCurrentUser && (
                              <span
                                style={{ padding: "2px 8px" }}
                                className="shrink-0 rounded-full bg-purple-500/15 text-[11px] font-medium text-purple-300"
                              >
                                You
                              </span>
                            )}
                          </div>

                          <p
                            style={{ marginTop: "4px" }}
                            className="truncate text-xs text-gray-400"
                          >
                            Joined {formatDate(member.joined_at)}
                          </p>
                        </div>
                      </div>

                      {/* ROLE AND ACTIONS */}
                      <div
                        style={{ gap: "6px" }}
                        className="flex shrink-0 flex-wrap items-center"
                      >
                        <span
                          style={{ padding: "5px 10px", gap: "6px" }}
                          className={`flex items-center rounded-full border text-xs font-medium capitalize ${getRoleStyle(
                            member.role,
                          )}`}
                        >
                          {getRoleIcon(member.role)}
                          {member.role}
                        </span>

                        {canPromote && (
                          <button
                            type="button"
                            title="Promote to moderator"
                            aria-label="Promote to moderator"
                            disabled={loadingAction !== null}
                            onClick={() => handlePromote(member)}
                            style={{ padding: "6px" }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-blue-400 transition hover:bg-blue-500/10 disabled:opacity-50"
                          >
                            {loadingAction === `promote-${member.user_id}` ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <ArrowUp size={16} />
                            )}
                          </button>
                        )}

                        {canDemote && (
                          <button
                            type="button"
                            title="Demote to member"
                            aria-label="Demote to member"
                            disabled={loadingAction !== null}
                            onClick={() => handleDemote(member)}
                            style={{ padding: "6px" }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-blue-400 transition hover:bg-blue-500/10 disabled:opacity-50"
                          >
                            {loadingAction === `demote-${member.user_id}` ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <ArrowDown size={16} />
                            )}
                          </button>
                        )}

                        {canRemove && (
                          <button
                            type="button"
                            title="Remove member"
                            aria-label="Remove member"
                            disabled={loadingAction !== null}
                            onClick={() => handleRemoveMember(member)}
                            style={{ padding: "6px" }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                          >
                            {loadingAction === `remove-${member.user_id}` ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <UserMinus size={16} />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p
                  style={{ padding: "24px 12px" }}
                  className="text-center text-sm text-gray-400"
                >
                  No members found.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div
          style={{ padding: "14px 20px" }}
          className="shrink-0 border-t border-white/10 sm:px-6 sm:py-4"
        >
          <button
            type="button"
            onClick={onClose}
            style={{ padding: "11px 16px" }}
            className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 text-sm font-semibold text-white shadow-md shadow-purple-600/20 transition hover:brightness-110 active:scale-[0.99]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default GroupDetailsModal;
