import { ImageResponse } from "next/og";
import { getReel } from "@/lib/actions";

export const runtime = "nodejs";
export const revalidate = 3600;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const reel = await getReel(id);

  if (!reel) {
    return new ImageResponse(
      (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: "#1F3A32", color: "#9AAFA2", fontSize: 32 }}>
          콘텐츠를 찾을 수 없습니다
        </div>
      ),
      { ...size }
    );
  }

  const categories = reel.categories.map(({ category }: { category: { name: string } }) => category.name);
  const tags = reel.tags.map(({ tag }: { tag: { name: string } }) => tag.name);

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#1F3A32",
          padding: 60,
        }}
      >
        {/* Thumbnail */}
        <div style={{ display: "flex", width: 340, height: 510, borderRadius: 20, overflow: "hidden", flexShrink: 0 }}>
          {reel.thumbnail ? (
            <img src={reel.thumbnail} alt="" width={340} height={510} style={{ objectFit: "cover" }} />
          ) : (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: "#34574A", fontSize: 64 }}>
              🎬
            </div>
          )}
        </div>

        {/* Info */}
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 50, flex: 1, justifyContent: "center" }}>
          {/* Categories */}
          {categories.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 20 }}>
              {categories.map((name: string) => (
                <div key={name} style={{ background: "rgba(242,179,61,0.12)", color: "#F2B33D", padding: "8px 20px", borderRadius: 30, fontSize: 24 }}>
                  {name}
                </div>
              ))}
            </div>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
              {tags.map((name: string) => (
                <div key={name} style={{ background: "rgba(220,230,220,0.1)", color: "#DCE6DC", padding: "6px 16px", borderRadius: 30, fontSize: 20 }}>
                  #{name}
                </div>
              ))}
            </div>
          )}

          {/* Memo */}
          {reel.memo && (
            <div style={{ color: "#D0DCD2", fontSize: 22, lineHeight: 1.6, marginBottom: 24 }}>
              {reel.memo.length > 100 ? reel.memo.slice(0, 100) + "..." : reel.memo}
            </div>
          )}

          {/* Visited badge */}
          {reel.visited && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
              <span style={{ color: "#F2B33D", fontSize: 28 }}>★</span>
              <span style={{ color: "#F2B33D", fontSize: 20 }}>방문/구매 완료</span>
            </div>
          )}

          {/* Branding */}
          <div style={{ display: "flex", alignItems: "center", marginTop: "auto" }}>
            <span style={{ color: "#DCE6DC", fontSize: 32, fontWeight: 700 }}>Trovely</span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
