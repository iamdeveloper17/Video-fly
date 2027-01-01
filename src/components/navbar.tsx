"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { LogOut } from "lucide-react";

export function Navbar() {
  const { data: session, status } = useSession();

  return (
    <nav className="border-b border-border px-6 py-4 flex items-center justify-between bg-background">
      {/* Sirf Logo component rakho, jo khud Link hai */}
      <Logo />

      <div className="flex items-center gap-4">
        <ThemeToggle />
        {status === "loading" ? (
          <span className="text-sm text-muted-foreground">Loading...</span>
        ) : session?.user ? (
          <>
            <Link
              href="/dashboard"
              className={buttonVariants({ variant: "ghost" })}
            >
              Dashboard
            </Link>
            <div className="flex items-center gap-2 pl-2 border-l border-border">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-purple-500 text-white flex items-center justify-center text-sm font-bold">
                {session.user.name?.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium hidden sm:block">
                {session.user.name}
              </span>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-xs text-muted-foreground hover:text-destructive ml-2 flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            </div>
          </>
        ) : (
          <>
            <Link
              href="/sign-in"
              className={buttonVariants({ variant: "ghost" })}
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className={buttonVariants({ variant: "default" })}
            >
              Get Started
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}