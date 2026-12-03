"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { TagInput } from "./tag-input";
import { CategorySelect } from "./category-select";
import { createReel, updateReel } from "@/lib/actions";
import { CategoryOption, ReelWithRelations } from "@/types";
import { normalizeReelUrl } from "@/lib/reel-url";
import { ReelThumbnail } from "./reel-thumbnail";
import { ImageIcon } from "lucide-react";

export function ReelForm({
  categories,
  reel,
  initialUrl,
  backHref,
}: {
  categories: CategoryOption[];
  reel?: ReelWithRelations;
  initialUrl?: string;
  backHref?: string;
}) {
  const router = useRouter();
  const isEdit = !!reel;
  const initialNormalizedUrl = reel
    ? (normalizeReelUrl(reel.url)?.url ?? null)
    : null;

  const [url, setUrl] = useState(reel?.url || initialUrl || "");
  const [categoryIds, setCategoryIds] = useState<string[]>(
    reel?.categories.map(({ category }) => category.id) || [],
  );
  const [tags, setTags] = useState<string[]>(
    reel?.tags.map(({ tag }) => tag.name) || [],
  );
  const [memo, setMemo] = useState(reel?.memo || "");
  const [review, setReview] = useState(reel?.review || "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMode, setSubmitMode] = useState<"home" | "continue">("home");
  const [manualThumbnail, setManualThumbnail] = useState<string | null>(null);
  const [manualThumbnailName, setManualThumbnailName] = useState("");
  // /api/og 조회 결과 (어느 url에 대한 것인지 함께 저장)
  const [fetched, setFetched] = useState<{ url: string; thumbnail: string | null; caption: string | null } | null>(null);

  // 미리보기 상태는 입력에서 "파생" — effect에서 setState 하지 않음 (set-state-in-effect 회피)
  const normalizedUrlForPreview = normalizeReelUrl(url)?.url ?? null;
  let thumbnailPreview: string | null;
  let previewAttempted: boolean;
  let previewLoading: boolean;
  if (manualThumbnail) {
    thumbnailPreview = manualThumbnail;
    previewAttempted = true;
    previewLoading = false;
  } else if (!normalizedUrlForPreview) {
    thumbnailPreview = null;
    previewAttempted = false;
    previewLoading = false;
  } else if (normalizedUrlForPreview === initialNormalizedUrl && reel?.thumbnail) {
    thumbnailPreview = reel.thumbnail;
    previewAttempted = true;
    previewLoading = false;
  } else if (fetched && fetched.url === normalizedUrlForPreview) {
    thumbnailPreview = fetched.thumbnail;
    previewAttempted = true;
    previewLoading = false;
  } else {
    thumbnailPreview = null;
    previewAttempted = false;
    previewLoading = true; // 디바운스 fetch 진행 중
  }

  // url이 새로 바뀐 경우에만 디바운스 후 /api/og 조회. effect는 fetch만 하고
  // setState는 비동기 콜백(setFetched)에서만 → set-state-in-effect 회피.
  useEffect(() => {
    if (manualThumbnail) return;
    const normalizedUrl = normalizeReelUrl(url)?.url ?? null;
    if (!normalizedUrl) return;
    if (normalizedUrl === initialNormalizedUrl && reel?.thumbnail) return;
    if (fetched && fetched.url === normalizedUrl) return; // 이미 조회함

    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(`/api/og?url=${encodeURIComponent(normalizedUrl)}`);
        const data = await res.json();
        setFetched({ url: normalizedUrl, thumbnail: data.thumbnail || null, caption: data.caption || null });
      } catch {
        setFetched({ url: normalizedUrl, thumbnail: null, caption: null });
      }
    }, 500);
    return () => clearTimeout(timeout);
  }, [url, initialNormalizedUrl, manualThumbnail, reel?.thumbnail, fetched]);

  function handleThumbnailFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("이미지 파일만 썸네일로 업로드할 수 있습니다.");
      return;
    }

    const maxSizeInBytes = 2 * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      setError("썸네일 이미지는 2MB 이하만 업로드할 수 있습니다.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      setManualThumbnail(result);
      setManualThumbnailName(file.name);
      setError("");
    };
    reader.onerror = () => {
      setError("썸네일 이미지를 불러오지 못했습니다.");
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveManualThumbnail() {
    setManualThumbnail(null);
    setManualThumbnailName("");
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) {
      setError("콘텐츠 URL을 입력해주세요");
      return;
    }

    const normalizedUrl = normalizeReelUrl(url)?.url ?? null;
    if (!normalizedUrl) {
      setError("올바른 인스타그램 게시물 또는 유튜브 영상 URL을 입력해주세요");
      return;
    }
    setSubmitting(true);
    setError("");

    const formData = {
      url: normalizedUrl,
      thumbnail:
        manualThumbnail ?? (previewAttempted ? thumbnailPreview : undefined),
      memo: memo.trim() || undefined,
      review: review.trim() || undefined,
      categoryIds,
      tagNames: tags,
    };

    // 캡션은 새로 저장할 때만, 미리보기 조회로 받은 값을 그대로 넘긴다(추가 요청 없음)
    const caption = fetched && fetched.url === normalizedUrl ? fetched.caption : null;
    const result = isEdit
      ? await updateReel(reel!.id, formData)
      : await createReel({ ...formData, caption });

    if (result.error) {
      setError(result.error);
      setSubmitting(false);
      return;
    }

    if (isEdit) {
      router.push(
        backHref
          ? `/reels/${reel!.id}?back=${encodeURIComponent(backHref)}`
          : `/reels/${reel!.id}`,
      );
      return;
    }

    if (submitMode === "continue") {
      setUrl("");
      setCategoryIds([]);
      setTags([]);
      setMemo("");
      setReview("");
      setFetched(null);
      setManualThumbnail(null);
      setManualThumbnailName("");
      setSubmitting(false);
      setSubmitMode("home");
      return;
    }

    router.push("/");
  }

  function handleContinueClick() {
    setSubmitMode("continue");
  }

  function handleDefaultClick() {
    setSubmitMode("home");
  }

  const submitLabel = submitting
    ? "저장 중..."
    : isEdit
      ? "수정하기"
      : "저장 후 홈으로";

  const continueLabel = submitting ? "저장 중..." : "저장하고 계속 추가";

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-5">
      <div>
        <label className="text-xs text-gray-400 mb-2 block">
          콘텐츠 주소
        </label>
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="인스타그램 게시물 또는 유튜브 영상 주소"
          className="w-full bg-field border border-gray-600 rounded-xl px-4 py-3 text-sm text-gray-100 placeholder-gray-400 focus:outline-none focus:border-brand"
        />
        <p className="mt-2 text-xs text-gray-500">
          인스타그램 게시물 또는 유튜브 영상/숏츠 링크를 저장할 수 있습니다.
        </p>
      </div>

      {!(thumbnailPreview || previewAttempted || previewLoading) && (
        // 주소를 넣기 전: 썸네일이 들어올 자리를 미리 보여 준다
        <div className="flex h-16 items-center justify-center gap-2 rounded-xl border border-dashed border-gray-600 text-sm text-gray-500">
          <ImageIcon size={18} aria-hidden />
          주소를 넣으면 썸네일을 가져와요
        </div>
      )}

      {(thumbnailPreview || previewAttempted || previewLoading) && (
        <div className="bg-gray-800 rounded-xl overflow-hidden">
          {/* 상세 화면 썸네일과 같은 크기 */}
          <div className="relative h-[48vh] min-h-80 max-h-[34rem] w-full">
            {previewLoading ? (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gray-700/90 px-4 text-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-500 border-t-brand" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-200">
                    썸네일을 불러오는 중입니다
                  </p>
                  <p className="text-xs text-gray-400">
                    추출까지 몇 초 정도 걸릴 수 있어요.
                  </p>
                </div>
              </div>
            ) : (
              <ReelThumbnail
                src={thumbnailPreview}
                alt=""
                className="h-full w-full object-cover"
                loading="eager"
                fetchPriority="high"
                fallbackLabel={
                  "썸네일을 불러오지 못했어요.\n직접 이미지를 추가할 수 있어요."
                }
              />
            )}
            {!previewLoading && (
              <label className="absolute bottom-3 right-3 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gray-950/80 px-3 py-2 text-xs font-semibold text-white shadow-lg ring-1 ring-white/10 backdrop-blur">
                <span>직접 썸네일 추가</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailFileChange}
                  className="sr-only"
                />
              </label>
            )}
          </div>
        </div>
      )}

      {manualThumbnailName ? (
        <div className="rounded-xl border border-gray-700 bg-gray-800/70 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-300">
                직접 추가한 썸네일
              </p>
              <p className="mt-1 truncate text-xs text-gray-500">
                {manualThumbnailName}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRemoveManualThumbnail}
              className="shrink-0 text-xs text-red-300"
            >
              제거
            </button>
          </div>
        </div>
      ) : null}

      <div>
        <label className="text-xs text-gray-400 mb-2 block">
          카테고리
        </label>
        <CategorySelect
          categories={categories}
          value={categoryIds}
          onChange={setCategoryIds}
        />
      </div>

      <div>
        <label className="text-xs text-gray-400 mb-2 block">
          태그
        </label>
        <TagInput value={tags} onChange={setTags} />
      </div>

      <div>
        <label className="text-xs text-gray-400 mb-2 block">
          메모
        </label>
        <textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="자유롭게 메모를 남겨 주세요"
          rows={3}
          className="block w-full bg-field border border-gray-600 rounded-xl px-4 py-3 text-sm text-gray-100 placeholder-gray-400 focus:outline-none focus:border-brand resize-none"
        />
      </div>

      <div>
        <label className="text-xs text-gray-400 mb-2 block">
          후기
        </label>
        <textarea
          id="review"
          value={review}
          onChange={(e) => setReview(e.target.value)}
          placeholder="다녀온 뒤 후기를 남겨 주세요"
          rows={3}
          className="block w-full scroll-mt-24 bg-field border border-gray-600 rounded-xl px-4 py-3 text-sm text-gray-100 placeholder-gray-400 focus:outline-none focus:border-brand resize-none"
        />
        <p className="mt-2 text-xs text-gray-500">
          후기를 쓰면 다녀옴으로 표시돼요.
        </p>
      </div>

      {error && <p className="text-red-300 text-sm">{error}</p>}

      {isEdit ? (
        <button
          type="submit"
          disabled={submitting}
          onClick={handleDefaultClick}
          className="w-full bg-brand text-brand-ink py-3.5 rounded-xl text-sm font-semibold disabled:opacity-50"
        >
          {submitLabel}
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="submit"
            disabled={submitting}
            onClick={handleDefaultClick}
            className="bg-brand text-brand-ink py-3.5 rounded-xl text-sm font-semibold disabled:opacity-50"
          >
            {submitLabel}
          </button>
          <button
            type="submit"
            disabled={submitting}
            onClick={handleContinueClick}
            className="border border-gray-600 py-3.5 rounded-xl text-sm font-semibold text-gray-100 disabled:opacity-50"
          >
            {continueLabel}
          </button>
        </div>
      )}
    </form>
  );
}
