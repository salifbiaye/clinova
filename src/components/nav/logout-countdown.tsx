"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Loader } from "@/components/ui/loader";
import { authClient } from "@/lib/auth-client";

const SECONDS = 3;

/**
 * Déconnexion avec 3 secondes pour changer d'avis : écran plein avec compte à rebours et bouton
 * "Annuler". À 0, la session est fermée et on repart sur /login.
 */
export function LogoutCountdown({ onCancel }: { onCancel: () => void }) {
  const [seconds, setSeconds] = useState(SECONDS);
  const startedRef = useRef(false);
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (seconds > 0 || startedRef.current) return;
    startedRef.current = true;
    (async () => {
      await authClient.signOut();
      router.push("/login");
      router.refresh();
    })();
  }, [seconds, router]);

  return createPortal(
    <div className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-6 bg-paper/95 px-6 backdrop-blur-sm">
      <Loader />
      <div className="text-center">
        <div className="text-lg font-semibold text-ink-900">
          {seconds > 0 ? `Déconnexion dans ${seconds} s…` : "Déconnexion…"}
        </div>
        <p className="mt-1 text-sm text-ink-600">Votre session va être fermée.</p>
      </div>
      {seconds > 0 && (
        <Button variant="ghost" type="button" onClick={onCancel}>
          Annuler
        </Button>
      )}
    </div>,
    document.body
  );
}
