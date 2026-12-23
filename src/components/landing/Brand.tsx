import Link from "next/link";
import { StudyBird } from "@/components/ui/StudyBird";

export function Brand() {
  return (
    <Link href="/" className="inline-flex items-center gap-2 font-brand text-xl font-bold tracking-tight sm:text-2xl">
      <StudyBird className="-ml-0.5 w-11 shrink-0 sm:w-14" />
      Fluentia
    </Link>
  );
}
