import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "원문정보 수집기 | open.go.kr",
  description: "대한민국 정보공개포털 원문정보 자동 수집 대시보드",
};

export const viewport: Viewport = {
  themeColor: "#1a56db",
};

function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid gap-8 md:grid-cols-3">
        <div>
          <p className="text-xs font-bold tracking-widest text-slate-400 mb-2">서비스</p>
          <ul className="text-sm space-y-1">
            <li><a className="inline-flex items-center min-h-[44px] min-w-[44px] justify-center hover:text-white underline-offset-4 hover:underline" href="/">대시보드</a></li>
            <li><a className="inline-flex items-center min-h-[44px] min-w-[44px] justify-center hover:text-white underline-offset-4 hover:underline" href="/documents">문서 목록</a></li>
            <li><a className="inline-flex items-center min-h-[44px] min-w-[44px] justify-center hover:text-white underline-offset-4 hover:underline" href="/stats">통계</a></li>
            <li><a className="inline-flex items-center min-h-[44px] min-w-[44px] justify-center hover:text-white underline-offset-4 hover:underline" href="https://github.com/changgi/open-go-kr-archive">GitHub 저장소</a></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-bold tracking-widest text-slate-400 mb-2">출처</p>
          <ul className="text-sm space-y-1">
            <li><a className="inline-flex items-center min-h-[44px] min-w-[44px] justify-center hover:text-white underline-offset-4 hover:underline" href="https://www.open.go.kr" rel="noopener" target="_blank">정보공개포털 open.go.kr</a></li>
            <li><a className="inline-flex items-center min-h-[44px] min-w-[44px] justify-center hover:text-white underline-offset-4 hover:underline" href="https://www.law.go.kr" rel="noopener" target="_blank">공공기관의 정보공개에 관한 법률</a></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-bold tracking-widest text-slate-400 mb-2">안내 · 버전</p>
          <p className="text-base leading-relaxed text-slate-300">공개된 원문정보를 수집·정리하는 비영리 대시보드입니다. 원문의 권리와 해석은 각 기관에 있습니다.</p>
          <p className="text-xs text-slate-400 mt-3">© 2026 창기 · v1.0.0 · 최종 갱신 2026-12-07</p>
        </div>
      </div>
    </footer>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-gray-50 min-h-screen">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
