"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Loader } from "@/components/ui/loader";
import { useAuth } from "@/context/AuthContext";

interface AuthGuardProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export function AuthGuard({ children, redirectTo = "/login" }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useAuth();
  const [hasChecked, setHasChecked] = useState(() => !isLoading && isAuthenticated);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        const fullPath =
          typeof window !== "undefined"
            ? `${pathname || "/dashboard/user"}${window.location.search || ""}`
            : pathname || "/dashboard/user";

        const redirectUrl = `${redirectTo}?redirect=${encodeURIComponent(fullPath)}`;
        router.replace(redirectUrl);
      } else {
        setHasChecked(true);
      }
    }
  }, [isLoading, isAuthenticated, pathname, redirectTo, router]);

  // Loading screen while verifying authentication or waiting for redirect
  if (isLoading || !hasChecked || !isAuthenticated) {
    return <Loader variant="fullScreen" size="lg" text="Verifying your session..." />;
  }

  return <>{children}</>;
}
