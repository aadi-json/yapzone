import { Zap, MessageCircle, Users, Settings, LogOut } from "lucide-react";

function Sidebar({
  activeTab = "messages",
  onTabChange = () => {},
  onLogout = () => {},
}) {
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
        <Zap size={22} />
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
                <span className="absolute -left-[12px] h-5 w-1 rounded-r-full bg-purple-500" />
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
        className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl text-gray-400 transition hover:bg-white/5 hover:text-gray-100 active:scale-95"
      >
        <Settings size={21} />
      </button>

      {/* Logout */}
      <button
        type="button"
        onClick={onLogout}
        title="Logout"
        aria-label="Logout"
        className="flex h-11 w-11 items-center justify-center rounded-2xl text-gray-400 transition hover:bg-red-500/10 hover:text-red-400 active:scale-95"
      >
        <LogOut size={21} />
      </button>
    </aside>
  );
}

export default Sidebar;
