import { useEffect, useRef, useState } from "react";
import { Plus, Redo2, Undo2, X } from "lucide-react";
import type { NoteTab } from "../utils/storage";

interface TabBarProps {
  tabs: NoteTab[];
  activeTabId: string;
  canUndo: boolean;
  canRedo: boolean;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  onNewTab: () => void;
  onRenameTab: (id: string, nextTitle: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  activeInChatIds?: string[];
  onToggleActiveInChat?: (id: string) => void;
}

export function TabBar({
  tabs,
  activeTabId,
  canUndo,
  canRedo,
  onSelectTab,
  onCloseTab,
  onNewTab,
  onRenameTab,
  onUndo,
  onRedo,
  activeInChatIds = [],
  onToggleActiveInChat,
}: TabBarProps) {
  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (editingTabId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingTabId]);

  const commitRename = () => {
    if (editingTabId) {
      const cleaned = draftTitle.trim();
      if (cleaned) {
        onRenameTab(editingTabId, cleaned);
      }
      setEditingTabId(null);
    }
  };

  return (
    <header
      className="flex h-[38px] shrink-0 items-center justify-between border-b border-[#252525] bg-[#121212] select-none"
      aria-label="Note tabs and view controls"
    >
      {/* Left: minimal note tabs */}
      <div
        className="matn-tabs-scroll flex h-full min-w-0 flex-1 items-center overflow-x-auto"
        role="tablist"
        aria-label="Open notes"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          const isRenaming = editingTabId === tab.id;

          return (
            <div
              key={tab.id}
              className={`group relative flex h-full shrink-0 items-center transition-colors ${
                isActive
                  ? "bg-[#1a1a1a] text-[#f2f2f2]"
                  : "bg-transparent text-[#888888] hover:bg-[#171717] hover:text-[#d0d0d0]"
              }`}
            >
              {isRenaming ? (
                <input
                  ref={inputRef}
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      commitRename();
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      setEditingTabId(null);
                    }
                  }}
                  aria-label="Rename note tab"
                  className="mx-2.5 w-28 rounded bg-[#262626] px-1.5 py-0.5 text-[12px] text-[#f4f4f4] outline-none ring-1 ring-[#444444]"
                />
              ) : (
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectTab(tab.id)}
                  onDoubleClick={() => {
                    setEditingTabId(tab.id);
                    setDraftTitle(tab.title);
                  }}
                  className="flex h-full cursor-pointer items-center whitespace-nowrap pr-2 pl-3.5 text-[12px] font-medium tracking-[0.01em] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-white/30"
                >
                  <span className="flex items-center gap-1.5">
                    {activeInChatIds.includes(tab.id) && (
                      <span
                        title="Active in chat"
                        aria-label="Active in chat"
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"
                      />
                    )}
                    <span className="max-w-[160px] truncate">{tab.title}</span>
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(tab.id);
                }}
                aria-label={`Close ${tab.title}`}
                className={`mr-2 flex h-4 w-4 cursor-pointer items-center justify-center rounded text-[#777777] transition-opacity hover:bg-[#2c2c2c] hover:text-[#ececec] ${
                  isActive ? "opacity-80" : "opacity-0 group-hover:opacity-80 focus-visible:opacity-100"
                }`}
              >
                <X className="h-3 w-3" strokeWidth={1.75} />
              </button>

              {isActive && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 bottom-0 left-0 h-[1.5px] bg-[#eaeaea]"
                />
              )}
            </div>
          );
        })}

        <button
          type="button"
          onClick={onNewTab}
          aria-label="New note"
          title="New note"
          className="flex h-full shrink-0 cursor-pointer items-center px-3 text-[#7a7a7a] transition-colors hover:text-[#e8e8e8] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-white/30"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Right: quiet chat-link toggle + undo/redo controls */}
      <div className="flex h-full shrink-0 items-center gap-1 pr-3 pl-2">
        {onToggleActiveInChat && activeTabId && (
          <button
            type="button"
            onClick={() => onToggleActiveInChat(activeTabId)}
            title={
              activeInChatIds.includes(activeTabId)
                ? "Active in chat — click to deactivate"
                : "Not active in chat — click to activate for chat"
            }
            className={`mr-1 flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
              activeInChatIds.includes(activeTabId)
                ? "bg-emerald-500/12 text-emerald-300 hover:bg-emerald-500/20"
                : "text-[#8a8a8a] hover:bg-[#222222] hover:text-[#e0e0e0]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                activeInChatIds.includes(activeTabId) ? "bg-emerald-400" : "bg-[#555555]"
              }`}
            />
            <span>{activeInChatIds.includes(activeTabId) ? "In chat" : "Use in chat"}</span>
          </button>
        )}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo"
          title="Undo (Ctrl+Z)"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[#d2d2d2] transition-colors hover:bg-[#262626] hover:text-white disabled:cursor-default disabled:text-[#525252] disabled:hover:bg-transparent disabled:hover:text-[#525252]"
        >
          <Undo2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Redo"
          title="Redo (Ctrl+Shift+Z)"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-[#d2d2d2] transition-colors hover:bg-[#262626] hover:text-white disabled:cursor-default disabled:text-[#525252] disabled:hover:bg-transparent disabled:hover:text-[#525252]"
        >
          <Redo2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>
    </header>
  );
}
