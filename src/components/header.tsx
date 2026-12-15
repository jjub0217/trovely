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
        <Link href="/" aria-label="Trovely" className="flex items-center">
          {/* 바탕 사각형과 바깥 여백을 뺀 텍스트 로고(logo.svg에서 글자 부분만 잘라 낸 파일). 예전 로고 자리 폭(91px)을 글자가 꽉 채운다 */}
          <Image src="/logo-wordmark.svg" alt="" width={91} height={31} priority />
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
