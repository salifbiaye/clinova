"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function LogoutButton() {
  const router = useRouter();

  return (
    <button
      onClick={async () => {
        await authClient.signOut();
        router.push("/login");
        router.refresh();
      }}
      aria-label="Déconnexion"
      title="Déconnexion"
      className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line text-ink-600 transition-colors duration-200 hover:bg-paper-dim"
    >
      <LogOut size={17} />
    </button>
  );
}
