"use client";

import { Menu, X } from "@/components/icons";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Logo } from "@/components/site/logo";
import { mainNav } from "@/config/site";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close the sheet on navigation.
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-run when the route changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className="inline-flex size-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent lg:hidden"
        >
          <Menu className="size-4" />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="glass-strong fixed inset-y-3 left-3 z-50 flex w-80 max-w-[85vw] flex-col rounded-2xl p-6 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left">
          <div className="flex items-center justify-between">
            <Dialog.Title asChild>
              <Link href="/" aria-label="EvaUI home" className="group">
                <Logo />
              </Link>
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close menu"
                className="inline-flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">Site navigation</Dialog.Description>
          <motion.nav
            className="mt-8 flex flex-col gap-1"
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } },
            }}
          >
            {mainNav.map((item) => {
              const active =
                !item.external && (pathname === item.href || pathname.startsWith(`${item.href}/`));
              const className = cn(
                "block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
              );
              return (
                <motion.div
                  key={item.href}
                  variants={{
                    hidden: { opacity: 0, x: -14 },
                    visible: {
                      opacity: 1,
                      x: 0,
                      transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                    },
                  }}
                >
                  {item.external ? (
                    <a href={item.href} className={className}>
                      {item.title}
                    </a>
                  ) : (
                    <Link href={item.href} className={className}>
                      {item.title}
                    </Link>
                  )}
                </motion.div>
              );
            })}
          </motion.nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
