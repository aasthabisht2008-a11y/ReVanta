import Link from "next/link";
import { Leaf } from "lucide-react";

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
      <span className="grid size-8 place-items-center rounded-[10px] bg-primary text-on-primary"><Leaf size={17} /></span>ReVanta
    </Link>
  );
}
