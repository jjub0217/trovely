"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Instagram, Star, Youtube } from "lucide-react";
import { ReelWithRelations } from "@/types";
import { toggleVisited } from "@/lib/actions";
import { ReelThumbnail } from "./reel-thumbnail";
import { writeListReturnState } from "@/lib/list-navigation";
import { cardMeta } from "@/lib/card-meta";

export function ReelCard({ reel, priority = false }: { reel: ReelWithRelations; priority?: boolean }) {
  const [visited, setVisited] = useState(reel.visited);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  async function handleToggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setVisited(!visited);
    await toggleVisited(reel.id);
  }

  function handleOpen() {
    const query = searchParams.toString();
    const url = query ? `${pathname}?${query}` : pathname;
    writeListReturnState({
      url,
      scrollY: window.scrollY,
      reelId: reel.id,
    });
  }

  const query = searchParams.toString();
  const backUrl = query ? `${pathname}?${query}` : pathname;
  const detailHref = `/reels/${reel.id}?back=${encodeURIComponent(backUrl)}`;

  // prefetch 끔: 화면에 보이는 카드마다 상세 화면을 미리 받으면 스크롤 중 요청이 몰려 썸네일이 늦게 뜬다
  // (2026-11-27 운영 측정: 카드 30개에 미리 받기 125번). 대신 상세 화면을 처음 열 때 조금 늦을 수 있다
  const meta = cardMeta(
    reel.categories.map(({ category }) => category.name),
    reel.tags.map(({ tag }) => tag.name),
  );
  const SourceIcon = reel.source === "youtube" ? Youtube : Instagram;

  return (
    <Link href={detailHref} onClick={handleOpen} prefetch={false} className="group block">
      <div data-reel-id={reel.id}>
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gray-800">
          <ReelThumbnail
            src={reel.thumbnail}
            reelId={reel.id}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "low"}
          />
          <button
            onClick={handleToggle}
            aria-label={visited ? "방문 완료 해제" : "방문 완료 표시"}
            className="absolute top-1.5 right-1.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/55 backdrop-blur-sm transition-colors hover:bg-black/70"
          >
            <Star
              size={14}
              className={visited ? "text-brand" : "text-white/60"}
              fill={visited ? "currentColor" : "none"}
            />
          </button>
        </div>
        {/* 첫 줄: 카테고리(없으면 미분류) + 태그, 두 줄까지. 태그 이름은 줄 바꿈에서 나뉘지 않게 한다 */}
        <div className="mt-2 flex items-start justify-between gap-1.5">
          <p className="line-clamp-2 min-w-0 break-keep text-xs leading-[17px] text-gray-500">
            <span className={meta.uncategorized ? "" : "font-medium text-gray-300"}>{meta.categoryText}</span>
            {meta.tagText && ` ${meta.tagText}`}
          </p>
          <SourceIcon
            size={15}
            className="mt-px shrink-0 text-gray-500"
            aria-label={reel.source === "youtube" ? "유튜브" : "인스타그램"}
            role="img"
          />
        </div>
        {reel.memo && (
          <p className="mt-1 line-clamp-2 text-xs leading-[17px] text-gray-400">{reel.memo}</p>
        )}
      </div>
    </Link>
  );
}
