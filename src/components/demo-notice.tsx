/** 데모 주소에서만 보이는 안내 띠. 예시 콘텐츠라는 것과 운영 서비스 주소를 함께 알린다 */
export function DemoNotice() {
  return (
    <p className="mx-6 mt-3 rounded-xl bg-gray-800 px-4 py-3 text-sm text-gray-200 break-keep">
      예시 콘텐츠로 Trovely를 체험할 수 있는 데모입니다.{" "}
      <a
        href="https://trovely.vercel.app/"
        target="_blank"
        rel="noopener noreferrer"
        className="whitespace-nowrap underline underline-offset-2"
      >
        운영 서비스 (로그인 필요)
      </a>
    </p>
  );
}
