
import Image from "next/image";

export default function ComingSoon() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-[#080808] px-6 text-white">

      <header className="absolute top-8 left-8 right-8 flex justify-between text-[10px] tracking-[0.2em] text-neutral-500">
        <span>INDEPENDENT VISUAL PRODUCTION</span>
        <span>EST. 2026</span>
      </header>

      <div className="flex flex-col items-center text-center">
        <Image
          src="/logo-white.png"
          alt="BSN"
          width={2172}
          height={724}
          priority
          className="w-[280px] md:w-[450px] h-auto"
        />

        <p className="mt-8 text-xs tracking-[0.4em] text-neutral-400">
          COMING SOON — 2026
        </p>

        <p className="mt-5 text-sm text-neutral-300">
          Something new is in the making.
        </p>

        <div className="mt-10 flex items-center gap-3">
          <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
          <span className="text-xs text-neutral-500">
            Website under construction
          </span>
        </div>
      </div>

      <footer className="absolute bottom-8 left-8 right-8 flex justify-between border-t border-neutral-800 pt-5 text-[10px] text-neutral-500">
        <span>© 2026 BSN. All rights reserved.</span>
        <span>FRANCE</span>
      </footer>

    </main>
  );
}