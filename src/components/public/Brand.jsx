import Image from "next/image";
import Link from "next/link";
import wasteWiseLogo from "../../../public/WasteWise Eco Recycling Logo (2).png";

export default function Brand({ className = "" }) {
  return (
    <Link href="/" className={`brand-mark inline-flex shrink-0 items-center rounded-lg ${className}`} aria-label="WasteWise home">
      <Image
        src={wasteWiseLogo}
        alt="WasteWise"
        width={172}
        height={60}
        className="h-auto w-[145px] sm:w-[172px]"
        priority
      />
    </Link>
  );
}
