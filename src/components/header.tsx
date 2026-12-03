"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu } from "lucide-react";
import { Sidebar } from "./sidebar";

export function Header({
  email,
  totalReels,
  visitedReels,
  showAiSettings = false,
}: {
  email: string;
  totalReels: number;
  visitedReels: number;
  showAiSettings?: boolean;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <div className="flex justify-between items-center px-6 py-4 border-b border-gray-800">
        <Link href="/" aria-label="Trovely" className="-my-2 -ml-3 flex items-center">
          {/* 텍스트 로고 SVG는 바탕 소나무색(#1F3A32)을 포함한다. 앱 바탕(gray-900)과 같은 색이라 경계 없이 보인다. */}
          <Image src="/logo.svg" alt="" width={91} height={40} priority />
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/reels/new" className="bg-brand text-brand-ink px-4 py-2 rounded-lg text-sm">
            + 추가
          </Link>
          <button onClick={() => setSidebarOpen(true)} className="text-gray-400 hover:text-gray-200">
            <Menu size={22} />
          </button>
        </div>
      </div>
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        email={email}
        totalReels={totalReels}
        visitedReels={visitedReels}
        showAiSettings={showAiSettings}
      />
    </>
  );
}
