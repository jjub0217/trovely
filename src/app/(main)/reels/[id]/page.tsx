import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight, ExternalLink, Instagram, Play, Youtube } from "lucide-react";
import { getReel } from "@/lib/actions";
import { ReelDetailActions } from "./detail-actions";
import { DetailVisitedToggle } from "./detail-visited-toggle";
import { ReelThumbnail } from "@/components/reel-thumbnail";
import { BackToListButton } from "@/components/back-to-list-button";

export const dynamic = "force-dynamic";

const BASE_URL = "https://trovely.vercel.app";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const reel = await getReel(id);
  if (!reel) return {};

  const categories = reel.categories.map(({ category }: { category: { name: string } }) => category.name);
  const tags = reel.tags.map(({ tag }: { tag: { name: string } }) => tag.name);
  const description = [
    categories.length > 0 ? `[${categories.join(", ")}]` : "",
    tags.length > 0 ? tags.join(", ") : "",
    reel.memo || "",
  ].filter(Boolean).join(" · ") || "저장된 콘텐츠";

  return {
    title: description.slice(0, 60),
    description: description.slice(0, 155),
    openGraph: {
      title: description.slice(0, 60),
      description: description.slice(0, 155),
      url: `${BASE_URL}/reels/${id}`,
      type: "article",
      ...(reel.thumbnail ? { images: [{ url: reel.thumbnail, width: 640, height: 640 }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: description.slice(0, 60),
      description: description.slice(0, 155),
    },
  };
}

export default async function ReelDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ back?: string }>;
}) {
  const { id } = await params;
  const { back } = await searchParams;
  const reel = await getReel(id);
  if (!reel) notFound();

  const categories = reel.categories.map(({ category }: { category: { name: string } }) => category.name);
  const tags = reel.tags.map(({ tag }: { tag: { name: string } }) => tag.name);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    name: categories.length > 0 ? categories.join(", ") : "콘텐츠",
    description: reel.memo || undefined,
    url: `${BASE_URL}/reels/${id}`,
    image: reel.thumbnail || undefined,
    datePublished: reel.createdAt.toISOString(),
    dateModified: reel.updatedAt.toISOString(),
    keywords: tags.join(", ") || undefined,
    publisher: {
      "@type": "Organization",
      name: "Trovely",
      url: BASE_URL,
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="flex items-center px-6 py-4 border-b border-gray-800">
        <BackToListButton backHref={back} />
      </div>
      <div className="p-6">
        <div className="bg-gray-800 rounded-xl h-[48vh] min-h-80 max-h-[34rem] relative mb-5 overflow-hidden">
          <a
            href={reel.url}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 block"
            aria-label={reel.source === "youtube" ? "YouTube에서 재생" : "인스타그램에서 재생"}
          >
            <ReelThumbnail
              src={reel.thumbnail}
              reelId={reel.id}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              loading="eager"
              fetchPriority="high"
              iconClassName="text-gray-500 text-3xl"
              fallbackLabel="썸네일을 불러오지 못했어요"
            />
            {reel.source === "youtube" && reel.thumbnail && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/45 backdrop-blur-sm">
                  <Play size={28} className="ml-1 fill-white text-white" />
                </div>
              </div>
            )}
          </a>
          <DetailVisitedToggle reelId={reel.id} initialVisited={reel.visited} />
        </div>
        <a
          href={reel.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-6 flex h-12 items-center justify-center gap-2 rounded-xl border border-gray-600 text-sm font-semibold text-gray-100"
        >
          {reel.source === "youtube" ? <Youtube size={18} aria-hidden /> : <Instagram size={18} aria-hidden />}
          {reel.source === "youtube" ? "유튜브에서 보기" : "인스타그램에서 보기"}
          <ExternalLink size={15} className="text-gray-400" aria-hidden />
        </a>
        {reel.categories.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-1.5">카테고리</p>
            <div className="flex gap-1.5 flex-wrap">
              {reel.categories.map(({ category }: { category: { id: string; name: string } }) => (
                <span key={category.id} className="bg-gray-800 text-gray-100 px-3 py-1 rounded-full text-sm">{category.name}</span>
              ))}
            </div>
          </div>
        )}
        {reel.tags.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-1.5">태그</p>
            <div className="flex gap-1.5 flex-wrap">
              {reel.tags.map(({ tag }: { tag: { id: string; name: string } }) => (
                <span key={tag.id} className="bg-gray-800 text-gray-300 px-3 py-1 rounded-full text-sm">#{tag.name}</span>
              ))}
            </div>
          </div>
        )}
        {reel.memo && (
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-1.5">메모</p>
            <div className="bg-gray-800 rounded-xl px-4 py-3.5 text-sm text-gray-200 leading-relaxed">{reel.memo}</div>
          </div>
        )}
        {!reel.review && (
          // 상자 전체가 링크. 화면 읽기 프로그램에는 상자 안 문장 대신 짧은 이름만 읽히게 한다
          <Link
            href={
              back
                ? `/reels/${reel.id}/edit?back=${encodeURIComponent(back)}#review`
                : `/reels/${reel.id}/edit#review`
            }
            aria-label="후기 작성하러 가기"
            className="mb-4 flex items-center gap-3 rounded-2xl border border-dashed border-gray-600 bg-gray-800/60 px-4 py-4"
          >
            <span className="flex-1">
              <span className="block text-sm font-medium text-gray-200">아직 후기가 없습니다</span>
              <span className="mt-1 block text-xs text-gray-400">
                실제로 방문하거나 구매했다면 후기를 남겨두면 나중에 다시 찾기 쉬워집니다.
              </span>
              <span className="mt-3 block text-sm text-brand">후기 작성하러 가기</span>
            </span>
            <ChevronRight size={18} className="shrink-0 text-gray-400" aria-hidden />
          </Link>
        )}
        {reel.review && (
          <div className="mb-4">
            <p className="text-xs text-gray-400 mb-1.5">후기</p>
            <div className="bg-gray-800 rounded-xl px-4 py-3.5 text-sm text-gray-200 leading-relaxed">{reel.review}</div>
          </div>
        )}
        <ReelDetailActions reelId={reel.id} backHref={back} />
        <p className="mt-3 text-center text-xs text-gray-500">
          {reel.createdAt.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" })} 저장
        </p>
      </div>
    </div>
  );
}
