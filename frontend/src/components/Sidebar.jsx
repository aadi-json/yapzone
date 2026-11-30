import { Zap, MessageCircle, Users, Settings } from "lucide-react";

function Sidebar({ activeTab = "messages", onTabChange = () => {} }) {
  const navItems = [
    { id: "messages", label: "Messages", Icon: MessageCircle },
    { id: "groups", label: "Groups", Icon: Users },
  ];

  return (
    <aside
      style={{
        backgroundColor: "#10101a",
        paddingTop: "20px",
        paddingBottom: "20px",
      }}
      className="flex h-full w-[68px] shrink-0 flex-col items-center border-r border-white/10 select-none"
    >
      {/* YapZone Logo */}
      <button
        type="button"
        onClick={() => onTabChange("messages")}
        title="YapZone"
        aria-label="YapZone Home"
        className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-violet-700 text-white shadow-md shadow-purple-600/25 transition hover:brightness-110 active:scale-95"
      >
        <Zap size={22} className="text-white" />
      </button>

      {/* Navigation */}
      <nav
        aria-label="Primary Navigation"
        style={{ marginTop: "36px", gap: "18px" }}
        className="flex flex-1 flex-col items-center"
      >
        {navItems.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              title={label}
              aria-label={label}
              aria-pressed={isActive}
              className={`relative flex h-11 w-11 items-center justify-center rounded-2xl transition-all active:scale-95 ${
                isActive
                  ? "bg-purple-600/20 text-purple-300"
                  : "text-gray-400 hover:bg-white/5 hover:text-gray-100"
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute -left-[12px] h-5 w-1 rounded-r-full bg-purple-500"
                />
              )}
              <Icon size={21} strokeWidth={isActive ? 2.2 : 1.85} />
            </button>
          );
        })}
      </nav>

      {/* Settings */}
      <button
        type="button"
        onClick={() => onTabChange("settings")}
        title="Settings"
        aria-label="Settings"
        aria-pressed={activeTab === "settings"}
        className={`relative flex h-11 w-11 items-center justify-center rounded-2xl transition-all active:scale-95 ${
          activeTab === "settings"
            ? "bg-purple-600/20 text-purple-300"
            : "text-gray-400 hover:bg-white/5 hover:text-gray-100"
        }`}
      >
        {activeTab === "settings" && (
          <span
            aria-hidden="true"
            className="absolute -left-[12px] h-5 w-1 rounded-r-full bg-purple-500"
          />
        )}
        <Settings
          size={21}
          strokeWidth={activeTab === "settings" ? 2.2 : 1.85}
        />
      </button>
    </aside>
  );
}

export default Sidebar;
