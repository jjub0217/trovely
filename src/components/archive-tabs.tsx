"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

const TAB_OPTIONS = [
  { id: "visited", label: "방문 완료" },
  { id: "reviewed", label: "후기 있음" },
] as const;

export function ArchiveTabs({ activeTab }: { activeTab: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleTabChange(tab: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    const queryString = params.toString();
    router.push(queryString ? `${pathname}?${queryString}` : pathname);
  }

  return (
    <div className="grid grid-cols-2 rounded-xl bg-gray-800 p-1" role="tablist">
      {TAB_OPTIONS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          onClick={() => handleTabChange(tab.id)}
          className={`rounded-lg py-2 text-sm transition-colors ${
            activeTab === tab.id ? "bg-gray-100 font-semibold text-gray-900" : "text-gray-400"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
