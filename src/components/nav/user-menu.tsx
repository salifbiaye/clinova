"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, LogOut, PenLine, ShieldAlert, UserCog } from "lucide-react";
import { Avatar, initials } from "@/components/ui/avatar";
import { RoleBadge } from "@/components/ui/badge";
import { ChangePasswordModal } from "@/features/account/components/change-password-modal";
import { SignatureModal } from "@/features/account/components/signature-modal";
import { EditProfileSheet } from "@/features/account/components/edit-profile-modal";
import { LogoutCountdown } from "./logout-countdown";
import { cn } from "@/lib/cn";

type Dialog = "profile" | "signature" | "password" | "logout" | null;

function MenuItem({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 px-5 py-2.5 text-left text-[13.5px] transition-colors duration-150",
        danger ? "text-danger hover:bg-danger-soft" : "text-ink-900 hover:bg-paper-dim"
      )}
    >
      <span className={danger ? "text-danger" : "text-ink-600"}>{icon}</span>
      {label}
    </button>
  );
}

/**
 * Avatar seul dans la barre du haut ; au clic, carte flottante (identité, rôle, actions du compte,
 * déconnexion) comme dans la maquette. Remplace la rangée d'icônes + le nom affiché en clair.
 */
export function UserMenu({
  userId,
  name,
  email,
  role,
  image,
  canEditProfile = true,
}: {
  userId: string;
  name: string;
  email: string;
  role: string;
  image?: string | null;
  /** Faux pour le super admin : il n'appartient à aucun cabinet, son profil ne passe pas par cette action. */
  canEditProfile?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const [dialog, setDialog] = useState<Dialog>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [prenom, ...rest] = name.split(" ");
  const label = initials(rest.join(" ") || prenom, prenom);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function openDialog(next: Dialog) {
    setOpen(false);
    setDialog(next);
  }

  return (
    <>
      <div ref={containerRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu du compte"
          aria-haspopup="menu"
          aria-expanded={open}
          title={name}
          className="flex cursor-pointer items-center justify-center rounded-full outline-offset-2 transition-opacity duration-150 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-brand"
        >
          <Avatar label={label} src={image} size="sm" />
        </button>

        {open && (
          <div
            role="menu"
            className="absolute right-0 top-[calc(100%+10px)] z-50 w-72 border border-line bg-card pb-1.5"
          >
            <div className="flex items-center gap-3 px-5 pb-3.5 pt-5">
              <Avatar label={label} src={image} size="md" />
              <div className="min-w-0">
                <div className="truncate text-[14px] font-semibold text-ink-900">{name}</div>
                <div className="truncate text-[12px] text-ink-600">{email}</div>
              </div>
            </div>
            <div className="flex items-center justify-between px-5 pb-3 text-[12px]">
              <span className="text-ink-400">Rôle</span>
              <RoleBadge role={role} />
            </div>

            <div className="border-t border-line py-1.5">
              {canEditProfile && (
                <MenuItem icon={<UserCog size={16} />} label="Modifier mon profil" onClick={() => openDialog("profile")} />
              )}
              {role === "MEDECIN" && (
                <MenuItem icon={<PenLine size={16} />} label="Ma signature et cachet" onClick={() => openDialog("signature")} />
              )}
              <MenuItem icon={<KeyRound size={16} />} label="Changer le mot de passe" onClick={() => openDialog("password")} />
              {(role === "MEDECIN" || role === "SECRETAIRE") && (
                <MenuItem
                  icon={<ShieldAlert size={16} />}
                  label={role === "MEDECIN" ? "Fermer mon cabinet…" : "Supprimer mon compte…"}
                  onClick={() => {
                    setOpen(false);
                    router.push("/account#zone-sensible");
                  }}
                />
              )}
            </div>
            <div className="border-t border-line pt-1.5">
              <MenuItem icon={<LogOut size={16} />} label="Déconnexion" onClick={() => openDialog("logout")} danger />
            </div>
          </div>
        )}
      </div>

      {dialog === "profile" && (
        <EditProfileSheet userId={userId} name={name} email={email} image={image} onClose={() => setDialog(null)} />
      )}
      {dialog === "signature" && <SignatureModal onClose={() => setDialog(null)} />}
      {dialog === "password" && <ChangePasswordModal onClose={() => setDialog(null)} />}
      {dialog === "logout" && <LogoutCountdown onCancel={() => setDialog(null)} />}
    </>
  );
}
