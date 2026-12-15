"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { deleteReel } from "@/lib/actions";
import { DeleteDialog } from "@/components/delete-dialog";

export function ReelDetailActions({
  reelId,
  backHref,
}: {
  reelId: string;
  backHref?: string;
}) {
  const router = useRouter();
  const [showDelete, setShowDelete] = useState(false);

  async function handleDelete() {
    await deleteReel(reelId);
    router.push("/");
  }

  return (
    <>
      {/* 내용 맨 끝에 같은 너비로 나란히. 삭제는 흐린 버튼, 빨강은 확인 창의 마지막 삭제 버튼에만 쓴다 */}
      <div className="mt-6 grid grid-cols-2 gap-2">
        <Link
          href={backHref ? `/reels/${reelId}/edit?back=${encodeURIComponent(backHref)}` : `/reels/${reelId}/edit`}
          className="flex h-12 items-center justify-center rounded-xl border border-gray-600 text-sm font-semibold text-gray-100"
        >
          수정하기
        </Link>
        <button
          onClick={() => setShowDelete(true)}
          className="h-12 rounded-xl bg-gray-800 text-sm font-semibold text-gray-400"
        >
          삭제
        </button>
      </div>
      <DeleteDialog open={showDelete} onConfirm={handleDelete} onCancel={() => setShowDelete(false)} />
    </>
  );
}
