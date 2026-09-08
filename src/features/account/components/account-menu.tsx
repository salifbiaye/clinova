"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, KeyRound, LogOut, Moon, PenLine, Sun, UserCog } from "lucide-react";
import { Avatar, initials } from "@/components/ui/avatar";
import { RoleBadge } from "@/components/ui/badge";
import { useThemeToggle } from "@/components/theme/theme-toggle";
import { authClient } from "@/lib/auth-client";
import { ChangePasswordModal } from "./change-password-modal";
import { SignatureModal } from "./signature-modal";
import { EditProfileSheet } from "./edit-profile-modal";

function Row({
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
      onClick={onClick}
      className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border border-line bg-card px-4 py-3.5 text-left text-[14.5px] font-medium transition-colors duration-200 hover:bg-paper-dim ${
        danger ? "text-danger" : "text-ink-900"
      }`}
    >
      <span className={danger ? "text-danger" : "text-ink-500"}>{icon}</span>
      <span className="flex-1">{label}</span>
      <ChevronRight size={16} className="text-ink-400" />
    </button>
  );
}

export function AccountMenu({
  userId,
  name,
  email,
  role,
  image,
}: {
  userId: string;
  name: string;
  email: string;
  role: string;
  image?: string | null;
}) {
  const [prenom, ...rest] = name.split(" ");
  const [showProfile, setShowProfile] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showSignature, setShowSignature] = useState(false);
  const { isDark, toggle } = useThemeToggle();
  const router = useRouter();

  async function handleLogout() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div>
      <div className="flex items-center gap-3.5 rounded-2xl border border-line bg-card p-4">
        <Avatar label={initials(rest.join(" ") || prenom, prenom)} src={image} size="lg" />
        <div className="min-w-0">
          <div className="truncate text-[16px] font-semibold text-ink-900">{name}</div>
          <div className="truncate text-[13px] text-ink-600">{email}</div>
          <div className="mt-1.5">
            <RoleBadge role={role} />
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2">
        <Row icon={<UserCog size={17} />} label="Modifier mon profil" onClick={() => setShowProfile(true)} />
        {role === "MEDECIN" && (
          <Row icon={<PenLine size={17} />} label="Ma signature et cachet" onClick={() => setShowSignature(true)} />
        )}
        <Row icon={<KeyRound size={17} />} label="Changer le mot de passe" onClick={() => setShowPassword(true)} />
        <Row
          icon={isDark ? <Sun size={17} /> : <Moon size={17} />}
          label={isDark ? "Passer en mode clair" : "Passer en mode sombre"}
          onClick={toggle}
        />
        <Row icon={<LogOut size={17} />} label="Déconnexion" onClick={handleLogout} danger />
      </div>

      {showProfile && (
        <EditProfileSheet userId={userId} name={name} email={email} image={image} onClose={() => setShowProfile(false)} />
      )}
      {showPassword && <ChangePasswordModal onClose={() => setShowPassword(false)} />}
      {showSignature && <SignatureModal onClose={() => setShowSignature(false)} />}
    </div>
  );
}
