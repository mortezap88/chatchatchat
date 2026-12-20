import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Loader2, MapPin } from "lucide-react";
import type { TextDirection } from "../utils/direction";
import type { BlockType } from "../utils/markdown";
import type { EditMode, SpatialEditContext, TableEditMeta } from "../utils/edit";
import type { ContextMenuAction, ContextMenuTarget } from "./ContextMenu";

export interface InlineEditRequest {
  x: number;
  y: number;
  preview: string;
  label: string;
  mode: EditMode;
  targetType: BlockType | "insert";
  source: "rendered" | "raw";
  blockIndex?: number;
  insertAtIndex?: number;
  selectedText: string;
  beforeContext: string;
  afterContext: string;
  tableMeta?: TableEditMeta;
  contextTarget: ContextMenuTarget;
  context?: SpatialEditContext;
  pointerWord?: string;
  rawStart?: number;
  rawEnd?: number;
}

interface InlineEditBoxProps {
  request: InlineEditRequest;
  dir: TextDirection;
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmit: (instruction: string) => void;
  onQuickDelete: () => void;
  onManualAction: (action: ContextMenuAction) => void;
  onClose: () => void;
}

export function InlineEditBox({
  request,
  isSubmitting,
  errorMessage,
  onSubmit,
  onClose,
}: InlineEditBoxProps) {
  const [instruction, setInstruction] = useState("");
  const boxRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [pos, setPos] = useState({ left: request.x, top: request.y });

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pad = 12;
    const gap = 16;
    const left = Math.min(Math.max(pad, request.x - 24), window.innerWidth - rect.width - pad);
    const fitsBelow = request.y + gap + rect.height <= window.innerHeight - pad;
    const preferredTop = fitsBelow
      ? request.y + gap
      : request.y - rect.height - gap;
    const top = Math.min(Math.max(pad, preferredTop), window.innerHeight - rect.height - pad);
    setPos({ left, top });
  }, [request.x, request.y, errorMessage]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [request.x, request.y, request.blockIndex, request.mode]);

  useEffect(() => {
    setInstruction("");
  }, [request.x, request.y, request.blockIndex, request.mode, request.selectedText]);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (isSubmitting) return;
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSubmitting, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = instruction.trim();
    if (!trimmed || isSubmitting) return;
    onSubmit(trimmed);
  };

  const pointerWord = request.pointerWord?.trim() ?? "";

  return (
    <div
      ref={boxRef}
      role="dialog"
      aria-label="Edit note from this point"
      style={{ left: pos.left, top: pos.top }}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed z-50 w-[min(92vw,376px)] rounded-xl border border-[#3a3a3a] bg-[#202020] p-3 text-[12.5px] text-[#e8e8e8] shadow-[0_20px_50px_rgba(0,0,0,0.72)]"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <input
          ref={inputRef}
          type="text"
          value={instruction}
          disabled={isSubmitting}
          dir="auto"
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="What should change?"
          aria-label="What should change"
          className="w-full rounded-lg border border-[#353535] bg-[#151515] px-3 py-2.5 text-[13px] text-[#f2f2f2] placeholder-[#686868] outline-none transition-colors focus:border-[#5c5c5c] disabled:opacity-60"
        />

        {errorMessage && (
          <p role="alert" className="px-0.5 text-[11.5px] leading-snug text-[#f0a2a2]">
            {errorMessage}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex min-w-0 items-center gap-1.5 px-0.5 text-[11px] text-[#7a7a7a]">
            {pointerWord && (
              <>
                <MapPin className="h-3 w-3 shrink-0 text-[#6e6e6e]" />
                <span dir="auto" className="truncate">
                  {pointerWord}
                </span>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="cursor-pointer rounded-md px-2.5 py-1 text-[12px] text-[#9a9a9a] transition-colors hover:bg-[#2b2b2b] hover:text-[#e8e8e8] disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!instruction.trim() || isSubmitting}
              className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f5f5f5] px-3.5 py-1 text-[12px] font-medium text-[#141414] transition-colors hover:bg-white disabled:cursor-default disabled:opacity-40"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>Updating…</span>
                </>
              ) : (
                <span>Apply</span>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
