"use client";

import { useState } from "react";
import { normalizeTagName } from "@/lib/tag-name";

export function TagInput({ value, onChange }: { value: string[]; onChange: (tags: string[]) => void }) {
  const [input, setInput] = useState("");

  function addTag() {
    const normalized = normalizeTagName(input);
    if (normalized && !value.includes(normalized)) {
      onChange([...value, normalized]);
    }
    setInput("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      addTag();
    }
  }

  function removeTag(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div className="bg-field border border-gray-600 rounded-xl px-4 py-2.5 flex gap-1.5 flex-wrap items-center">
      {value.map((tag, i) => (
        <span key={i} className="bg-brand text-brand-ink font-semibold px-2.5 py-1 rounded-full text-xs flex items-center gap-1">
          #{tag}
          <button type="button" onClick={() => removeTag(i)} aria-label={`${tag} 태그 빼기`} className="text-brand-ink/70 hover:text-brand-ink">✕</button>
        </span>
      ))}
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={addTag}
        enterKeyHint="done"
        placeholder={value.length === 0 ? "태그 입력 후 완료" : ""}
        className="bg-transparent text-sm text-gray-100 placeholder-gray-400 outline-none flex-1 min-w-20"
      />
    </div>
  );
}
