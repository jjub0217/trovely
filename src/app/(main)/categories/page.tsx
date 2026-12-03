import Link from "next/link";
import { getCategoriesWithCount } from "@/lib/actions";
import { CategoryManager } from "./category-manager";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await getCategoriesWithCount();

  return (
    <div>
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-800">
        <Link href="/" className="text-gray-400" aria-label="뒤로가기">←</Link>
        <h1 className="text-lg font-bold text-gray-100">카테고리 관리</h1>
      </div>
      <CategoryManager categories={categories} />
    </div>
  );
}
