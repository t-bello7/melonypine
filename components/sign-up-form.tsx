"use client";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { APP_NAME } from "@/lib/constants";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const countryOptions = [
  { code: "en", label: "English", dialCode: "+44" },
  { code: "es", label: "Spanish", dialCode: "+34" },
  { code: "pt", label: "Portuguese", dialCode: "+351" },
  { code: "fr", label: "French", dialCode: "+33" },
  { code: "de", label: "German", dialCode: "+49" },
  { code: "nl", label: "Dutch", dialCode: "+31" },
  { code: "el", label: "Greek", dialCode: "+30" },
  { code: "it", label: "Italian", dialCode: "+39" },
  { code: "pl", label: "Polish", dialCode: "+48" },
  { code: "ro", label: "Romanian", dialCode: "+40" },
  { code: "ru", label: "Russian", dialCode: "+7" },
  { code: "uk", label: "Ukrainian", dialCode: "+380" },
  { code: "tr", label: "Turkish", dialCode: "+90" },
  { code: "hu", label: "Hungarian", dialCode: "+36" },
  { code: "no", label: "Norwegian", dialCode: "+47" },
  { code: "sv", label: "Swedish", dialCode: "+46" },
  { code: "fi", label: "Finnish", dialCode: "+358" },
  { code: "cs", label: "Czech", dialCode: "+420" },
  { code: "sk", label: "Slovak", dialCode: "+421" },
  { code: "sl", label: "Slovenian", dialCode: "+386" },
  { code: "hr", label: "Croatian", dialCode: "+385" },
  { code: "sr", label: "Serbian", dialCode: "+381" },
  { code: "mk", label: "Macedonian", dialCode: "+389" },
  { code: "bs", label: "Bosnian", dialCode: "+387" },
  { code: "lv", label: "Latvian", dialCode: "+371" },
  { code: "lt", label: "Lithuanian", dialCode: "+370" },
  { code: "hy", label: "Armenian", dialCode: "+374" },
  { code: "ka", label: "Georgian", dialCode: "+995" },
  { code: "kk", label: "Kazakh", dialCode: "+7" },
  { code: "az", label: "Azerbaijani", dialCode: "+994" },
  { code: "zh", label: "Chinese", dialCode: "+86" },
  { code: "hi", label: "Hindi", dialCode: "+91" },
  { code: "ja", label: "Japanese", dialCode: "+81" },
  { code: "ar", label: "Arabic", dialCode: "+966" },
  { code: "ms", label: "Malay", dialCode: "+60" },
  { code: "fil", label: "Filipino", dialCode: "+63" },
  { code: "th", label: "Thai", dialCode: "+66" },
  { code: "mn", label: "Mongolian", dialCode: "+976" },
  { code: "uz", label: "Uzbek", dialCode: "+998" },
  { code: "tk", label: "Turkmen", dialCode: "+993" },
  { code: "ky", label: "Kyrgyz", dialCode: "+996" },
  { code: "km", label: "Khmer", dialCode: "+855" },
  { code: "dz", label: "Dzongkha", dialCode: "+975" },
  { code: "he", label: "Hebrew", dialCode: "+972" },
  { code: "lo", label: "Lao", dialCode: "+856" },
  { code: "ko", label: "Korean", dialCode: "+82" },
  { code: "id", label: "Indonesian", dialCode: "+62" },
  { code: "ga", label: "Irish", dialCode: "+353" },
  { code: "bg", label: "Bulgarian", dialCode: "+359" },
];

export function SignUpForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [country, setCountry] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);
  const searchParams = useSearchParams();
  const refFromQuery = searchParams.get("ref") ?? "";
  const [refCode, setRefCode] = useState(refFromQuery);
  const [humanCheck, setHumanCheck] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const lastDialCodeRef = useRef("");
  const inputClassName =
    "h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-[15px] text-white placeholder:text-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0b10]";
  const selectClassName =
    "h-12 w-full rounded-2xl border border-white/10 bg-white/5 px-4 text-[15px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-[#0a0b10]";

  useEffect(() => {
    if (refFromQuery && !refCode) {
      setRefCode(refFromQuery);
    }
  }, [refFromQuery, refCode]);

  const handleCountryChange = (value: string) => {
    const selected = countryOptions.find((option) => option.code === value);
    const nextDialCode = selected?.dialCode ?? "";
    const trimmedPhone = phone.trim();
    const previousDialCode = lastDialCodeRef.current;

    setCountry(value);

    if (!nextDialCode) {
      lastDialCodeRef.current = "";
      return;
    }

    if (!trimmedPhone) {
      setPhone(`${nextDialCode} `);
    } else if (trimmedPhone.startsWith(nextDialCode)) {
      setPhone(trimmedPhone);
    } else if (previousDialCode && trimmedPhone.startsWith(previousDialCode)) {
      setPhone(`${nextDialCode}${trimmedPhone.slice(previousDialCode.length)}`);
    } else if (trimmedPhone.startsWith("+")) {
      const rest = trimmedPhone.replace(/^\+\d+\s*/, "");
      setPhone(rest ? `${nextDialCode} ${rest}` : `${nextDialCode} `);
    } else {
      setPhone(`${nextDialCode} ${trimmedPhone}`);
    }

    lastDialCodeRef.current = nextDialCode;
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    if (password !== repeatPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (!humanCheck) {
      setError("Please confirm you are human.");
      setIsLoading(false);
      return;
    }

    try {
      const metadata: Record<string, string> = {
        first_name: firstName,
        last_name: lastName,
        app: APP_NAME,
      };

      if (refCode.trim()) {
        metadata.referrer_code = refCode.trim();
      }

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata,
          emailRedirectTo: `${window.location.origin}/protected`,
        },
      });
      if (error) throw error;
      router.push("/sign-up-success");
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="space-y-3">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/70">
          <span className="h-2 w-2 rounded-full bg-primary" />
          Create account
        </div>
        <h2 className="text-3xl font-semibold text-white md:text-[34px]">
          Start your copy trading investment
        </h2>
        <p className="text-sm text-white/60">
          Open your account to follow top traders, mirror their positions, and manage risk with clarity.
        </p>
      </div>
      <form onSubmit={handleSignUp} className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="firstName" className="text-white/80">
              First Name
            </Label>
            <Input
              id="firstName"
              placeholder="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              autoComplete="given-name"
              className={inputClassName}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="lastName" className="text-white/80">
              Last Name
            </Label>
            <Input
              id="lastName"
              placeholder="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              autoComplete="family-name"
              className={inputClassName}
            />
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="email" className="text-white/80">
            Email address
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className={inputClassName}
          />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="country" className="text-white/80">
              Country
            </Label>
            <select
              id="country"
              className={selectClassName}
              value={country}
              onChange={(e) => handleCountryChange(e.target.value)}
            >
              <option value="">Select Country</option>
              {countryOptions.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="phone" className="text-white/80">
              Phone Number
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder="+1 555 0100"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              className={inputClassName}
            />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="gender" className="text-white/80">
              Gender
            </Label>
            <select
              id="gender"
              className={selectClassName}
              value={gender}
              onChange={(e) => setGender(e.target.value)}
            >
              <option value="">Select</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="nonbinary">Non-binary</option>
              <option value="prefer-not">Prefer not to say</option>
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="address" className="text-white/80">
              Address
            </Label>
            <Input
              id="address"
              placeholder="Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              autoComplete="street-address"
              className={inputClassName}
            />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="password" className="text-white/80">
              Password
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                className={`${inputClassName} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-4 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-white/70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0b10]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="repeat-password" className="text-white/80">
              Confirm Password
            </Label>
            <div className="relative">
              <Input
                id="repeat-password"
                type={showRepeatPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={repeatPassword}
                onChange={(e) => setRepeatPassword(e.target.value)}
                autoComplete="new-password"
                className={`${inputClassName} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowRepeatPassword((prev) => !prev)}
                aria-label={showRepeatPassword ? "Hide password" : "Show password"}
                className="absolute right-4 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-white/70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0b10]"
              >
                {showRepeatPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="refcode" className="text-white/80">
            Referral code (optional)
          </Label>
          <Input
            id="refcode"
            placeholder="Enter referral code"
            value={refCode}
            onChange={(e) => setRefCode(e.target.value)}
            autoComplete="off"
            className={inputClassName}
          />
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
          <input
            id="human"
            type="checkbox"
            className="mt-1 h-4 w-4 rounded-md border-white/20 bg-transparent text-primary accent-primary focus:ring-primary"
            checked={humanCheck}
            onChange={(e) => setHumanCheck(e.target.checked)}
          />
          <div className="text-sm">
            <Label htmlFor="human" className="cursor-pointer text-white">
              I am human
            </Label>
            <p className="text-xs text-white/50">
              A quick check to protect copy trading accounts.
            </p>
          </div>
        </div>

        {error && <p className="text-sm text-rose-400">{error}</p>}

        <Button
          type="submit"
          className="w-full rounded-full bg-gradient-to-r from-[#50e58b] via-[#34d177] to-[#1da455] px-6 py-3 text-base font-semibold text-black shadow-[0_24px_60px_-36px_rgba(74,222,128,0.55)] transition-transform hover:-translate-y-0.5 hover:opacity-90 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0b10]"
          disabled={isLoading}
        >
          {isLoading ? "Creating an account..." : "Sign Up"}
        </Button>
        <div className="text-center text-sm text-white/50">
          Already copying trades?{" "}
          <Link
            href="/login"
            className="font-semibold text-white underline decoration-primary underline-offset-4"
          >
            Sign in
          </Link>
        </div>
      </form>
    </div>
  );
}
