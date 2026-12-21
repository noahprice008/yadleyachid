import { useState, type FormEvent } from "react";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ADMIN_PASSWORD, ADMIN_USERNAME } from "@/config/admin";
import { useI18n } from "@/lib/i18n";

export function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const { language } = useI18n();
  const L = (he: string, en: string) => (language === "he" ? he : en);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [failed, setFailed] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (username.trim() === ADMIN_USERNAME && password === ADMIN_PASSWORD) onSuccess();
    else setFailed(true);
  };

  return (
    <section className="grid min-h-[70vh] place-items-center px-4 py-14">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-2xl border border-border bg-card p-7 shadow-lg sm:p-8"
      >
        <span className="grid size-12 place-items-center rounded-xl bg-secondary text-primary">
          <LockKeyhole className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-heading text-3xl font-bold text-primary">
          {L("כניסת מנהלים", "Admin sign-in")}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {L("לוח הניהול מיועד לצוות בלבד.", "The dashboard is for the team only.")}
        </p>
        <div className="mt-6 space-y-4">
          <div>
            <Label htmlFor="admin-username">{L("שם משתמש", "Username")}</Label>
            <Input
              id="admin-username"
              className="mt-2 h-11"
              dir="ltr"
              autoComplete="username"
              autoCapitalize="none"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                setFailed(false);
              }}
            />
          </div>
          <div>
            <Label htmlFor="admin-password">{L("סיסמה", "Password")}</Label>
            <Input
              id="admin-password"
              className="mt-2 h-11"
              dir="ltr"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setFailed(false);
              }}
            />
          </div>
        </div>
        {failed && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
          >
            {L("שם המשתמש או הסיסמה שגויים.", "The username or password is incorrect.")}
          </p>
        )}
        <Button type="submit" size="lg" className="mt-6 w-full">
          {L("כניסה", "Sign in")}
        </Button>
      </form>
    </section>
  );
}
