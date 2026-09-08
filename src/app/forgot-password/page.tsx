import { ForgotPasswordForm } from "./forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen flex-1 items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="font-display text-2xl font-semibold text-ink-900">Mot de passe oublié</div>
          <div className="mt-1 text-sm text-ink-600">
            Entrez votre email pour recevoir un lien de réinitialisation.
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-card p-7 shadow-sm">
          <ForgotPasswordForm />
        </div>
      </div>
    </div>
  );
}
