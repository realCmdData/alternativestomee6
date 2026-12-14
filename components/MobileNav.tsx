"use client";
import Link from "next/link";
import { useState } from "react";
import { MenuIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function MobileNav({ links }: { links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon-lg" className="md:hidden" aria-label="Menu" />}>
        <MenuIcon className="size-5" />
      </SheetTrigger>
      <SheetContent side="right" className="w-72">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <nav aria-label="Main" className="grid gap-1 px-2">
          {[...links, { href: "/suggest", label: "Suggest a bot" }].map((l) => (
            <Button
              key={l.href}
              variant="ghost"
              size="lg"
              className="h-11 justify-start px-3 text-base"
              nativeButton={false}
              render={<Link href={l.href} onClick={() => setOpen(false)} />}
            >
              {l.label}
            </Button>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
