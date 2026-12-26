import Image from "next/image";
import Link from "next/link";

export default function Brand() {
  return (
    <Link href="/" className="inline-flex shrink-0 items-center gap-2.5" aria-label="WasteWise home">
      <span className="overflow-hidden rounded-xl bg-[#073b29]">
        <Image src="/wastewise-logo.webp" alt="" width={54} height={36} className="h-9 w-[54px] object-cover" />
      </span>
      <span className="text-xl font-bold tracking-tight text-[#064B32]">Waste<span className="text-[#278443]">Wise</span></span>
    </Link>
  );
}
