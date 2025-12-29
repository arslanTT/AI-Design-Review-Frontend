"use client";
import { useEffect, useState } from "react";
import { useAuth } from "./context/AuthContext";
import { Logo } from "./icons/logo";
import { MobileMenu } from "./MobileMenu";
import { ModeToggle } from "./modeToggle";

import { UserProfile } from "./UserProfile";
import Link from "next/link";
import { Button } from "./ui/button";

export function Navbar() {
  const { loading, user } = useAuth();
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  if (loading) {
    return (
      <nav className="bg-(--navbar-bg) my-4 px-12 shadow-sm dark:shadow-[0_1px_0_0_rgba(255,255,255,0.05)]">
        <div className="container flex h-14 items-center justify-between">
          <Logo className="h-10 w-auto text-black dark:text-white" />
          <div className="flex items-center gap-5">
            <div className="h-8 w-8 animate-pulse rounded-full bg-gray-200 dark:bg-gray-700" />
          </div>
        </div>
      </nav>
    );
  }
  return (
    <nav className="bg-(--navbar-bg) my-4 px-12  shadow-sm dark:shadow-[0_1px_0_0_rgba(255,255,255,0.05)]">
      <div className="container flex h-14 items-center justify-between">
        <div className="flex items-center justify-center  g">
          {" "}
          <Logo className="h-10 w-auto text-black dark:text-white" />
        </div>
        <div className="flex items-center gap-5">
          {isMobile && user && (
            <MobileMenu email={user.email} name={user.username} />
          )}
          {!isMobile && user && (
            <UserProfile name={user.username} email={user.email} />
          )}
          {!user && (
            <Link href="/signin">
              <Button>Sign In</Button>
            </Link>
          )}
          <ModeToggle />
        </div>
      </div>
    </nav>
  );
}
