import Link from "next/link";
import Image from "next/image";

export function Brand() {
  return (
    <Link href="/" className="inline-flex items-center gap-1 font-brand text-xl font-bold tracking-tight sm:text-2xl">
      <Image src="/logo.png" alt="" width={57} height={38} className="-ml-1.5 w-11 sm:w-14" />
      Fluentia
    </Link>
  );
}
