"use client";

import Link from "next/link";
import {useRouter} from "next/navigation";
import {useEffect, useState, type FormEvent} from "react";
import {AuthCard} from "@/components/auth/AuthCard";
import {useAuth} from "@/components/auth/AuthProvider";
import {AlertBanner} from "@/components/ui/AlertBanner";
import {FormField} from "@/components/ui/FormField";
import {registerUser} from "@/lib/api/auth";
import {ApiError} from "@/lib/api/client";
import {AUTH_MESSAGES} from "@/lib/i18n/auth";

export default function RegisterPage() {
  const router = useRouter();
  const {user, isLoading: authLoading, setUser} = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState<{
    message: string;
    requestId?: string | null;
  } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/app");
    }
  }, [authLoading, user, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrorState(null);
    setFieldErrors({});

    try {
      const response = await registerUser({
        name,
        email,
        phone: phone.trim() || undefined,
        password,
        password_confirmation: passwordConfirmation,
      });
      setUser(response.user);
      /** Email verification is temporarily disabled and will be re-enabled later. */
      router.replace(
        response.user.email_verified_at ? "/app" : "/verify-email",
      );
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorState({message: error.message, requestId: error.requestId});
        setFieldErrors(error.fields);
      } else {
        setErrorState({message: AUTH_MESSAGES.errors.UNKNOWN_ERROR});
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title={AUTH_MESSAGES.register.title}
      subtitle={AUTH_MESSAGES.register.subtitle}
      footer={
        <p>
          {AUTH_MESSAGES.register.hasAccountText}{" "}
          <Link
            href="/login"
            className="font-semibold text-blue-700 hover:underline"
          >
            {AUTH_MESSAGES.register.loginLink}
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {errorState ? (
          <AlertBanner
            variant="error"
            message={errorState.message}
            requestId={errorState.requestId}
          />
        ) : null}

        <FormField
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          label={AUTH_MESSAGES.register.nameLabel}
          placeholder={AUTH_MESSAGES.register.namePlaceholder}
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldErrors.name?.[0]}
        />

        <FormField
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          label={AUTH_MESSAGES.register.emailLabel}
          placeholder={AUTH_MESSAGES.register.emailPlaceholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email?.[0]}
        />

        <FormField
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          label={AUTH_MESSAGES.register.phoneLabel}
          placeholder={AUTH_MESSAGES.register.phonePlaceholder}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={fieldErrors.phone?.[0]}
        />

        <FormField
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          label={AUTH_MESSAGES.register.passwordLabel}
          hint={AUTH_MESSAGES.register.passwordHint}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password?.[0]}
        />

        <FormField
          id="password_confirmation"
          name="password_confirmation"
          type="password"
          autoComplete="new-password"
          required
          label={AUTH_MESSAGES.register.passwordConfirmationLabel}
          value={passwordConfirmation}
          onChange={(e) => setPasswordConfirmation(e.target.value)}
          error={fieldErrors.password_confirmation?.[0]}
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800 focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? AUTH_MESSAGES.register.submittingButton
            : AUTH_MESSAGES.register.submitButton}
        </button>
      </form>
    </AuthCard>
  );
}
