"use client";

import { useEffect, useState } from "react";
import { SideBar } from "@/components/layout";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createClient } from "@/lib/supabase/client";
import { getUserProfile } from "@/lib/supabase/user";
import { useKycStatus } from "@/components/providers/KycStatusProvider";

type ProfileState = {
  firstName: string;
  lastName: string;
  fullName: string;
  initials: string;
  role: string;
  profilePicture: string;
  kycStatus: boolean;
  kycDocument: string;
};

const DashboardShell = ({ children }: { children: React.ReactNode }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingKyc, setIsUploadingKyc] = useState(false);
  const [avatarUploadError, setAvatarUploadError] = useState("");
  const [kycUploadError, setKycUploadError] = useState("");
  const { setKycStatus } = useKycStatus();
  const [profile, setProfile] = useState<ProfileState>({
    firstName: "",
    lastName: "",
    fullName: "",
    initials: "CC",
    role: "investor",
    profilePicture: "",
    kycStatus: false,
    kycDocument: "",
  });

  const uploadFile = async ({
    file,
    folder,
    setError,
    setUploading,
    onUploaded,
  }: {
    file: File;
    folder: "avatar" | "kyc";
    setError: (value: string) => void;
    setUploading: (value: boolean) => void;
    onUploaded: (publicUrl: string) => void;
  }) => {
    const maxBytes = 3 * 1024 * 1024;
    if (file.size > maxBytes) {
      setError("File must be 3MB or less.");
      return;
    }

    setError("");
    setUploading(true);

    try {
      const supabase = createClient();
      const { data: userData, error: userError } =
        await supabase.auth.getUser();
      if (userError || !userData.user) {
        setError("Unable to confirm your session. Please try again.");
        return;
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${userData.user.id}/${folder}/${Date.now()}-${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from("kyc-and-profile-pic")
        .upload(filePath, file, { upsert: false });

      if (uploadError) {
        setError(uploadError.message);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("kyc-and-profile-pic")
        .getPublicUrl(filePath);
      if (!publicUrlData?.publicUrl) {
        setError("Upload succeeded, but the file URL could not be retrieved.");
        return;
      }

      onUploaded(publicUrlData.publicUrl);
    } catch (error) {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const renderKycDocumentInput = () => (
    <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
      KYC document
      <input
        type="file"
        accept="image/jpeg,image/png,application/pdf,text/plain,application/msword"
        disabled={isUploadingKyc}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          const allowedTypes = [
            "image/jpeg",
            "image/png",
            "application/pdf",
            "text/plain",
            "application/msword",
          ];
          if (!allowedTypes.includes(file.type)) {
            setKycUploadError("Allowed types: JPEG, PNG, PDF, TXT, DOC.");
            return;
          }
          uploadFile({
            file,
            folder: "kyc",
            setError: setKycUploadError,
            setUploading: setIsUploadingKyc,
            onUploaded: (publicUrl) =>
              setProfile((prev) => ({
                ...prev,
                kycDocument: publicUrl,
              })),
          });
        }}
        className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
      />
      {kycUploadError && (
        <span className="text-xs font-medium text-red-600">
          {kycUploadError}
        </span>
      )}
    </label>
  );

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      const supabase = createClient();
      const data = await getUserProfile(supabase);
      if (isMounted) {
        setProfile((prev) => ({
          ...prev,
          firstName: data.firstName,
          lastName: data.lastName,
          fullName: data.fullName,
          initials: data.initials || "CC",
          role: data.role,
          profilePicture: data.profilePicture,
          kycStatus: data.kycStatus,
          kycDocument: data.kycDocument,
        }));
        setKycStatus(data.kycStatus);
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen w-full flex-col gap-4 text-[#0c0c0c] lg:flex-row lg:gap-6">
      <div className="flex items-center justify-between px-4 pt-4 lg:hidden">
        <button
          type="button"
          onClick={() => setIsMobileNavOpen(true)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-black/10 bg-white text-[#0c0c0c] shadow-sm"
        >
          <span className="sr-only">Open menu</span>
          <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5">
            <path
              d="M4 7h16M4 12h16M4 17h16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      {isMobileNavOpen && (
        <button
          type="button"
          onClick={() => setIsMobileNavOpen(false)}
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          aria-label="Close navigation"
        />
      )}

      <SideBar
        profile={profile}
        onProfileClick={() => setIsProfileOpen(true)}
        mobileOpen={isMobileNavOpen}
        onMobileClose={() => setIsMobileNavOpen(false)}
      />
      <div className="min-w-0 flex-1 rounded-[32px] border border-black/5 bg-white/80 p-4 shadow-[0_35px_80px_-55px_rgba(0,0,0,0.8)] backdrop-blur-sm sm:p-6">
        {children}
      </div>

      <Dialog
        open={isProfileOpen}
        onOpenChange={(open) => {
          setIsProfileOpen(open);
          if (!open) {
            setIsEditingProfile(false);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
              Profile
            </p>
            <DialogTitle className="text-2xl font-semibold">
              Account details
            </DialogTitle>
          </DialogHeader>

          <div className="mt-2 flex items-center gap-4 rounded-[24px] border border-black/5 bg-[#f7f8fa] p-4">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#dfff3f] via-[#c5f63b] to-[#0c0c0c] text-base font-semibold text-[#0c0c0c]">
              {profile.profilePicture ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.profilePicture}
                  alt={profile.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                profile.initials
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#0c0c0c]">
                {profile.fullName }
              </p>
              {profile.role !== "admin" && (
                <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                  {profile.kycStatus ? "KYC verified" : "KYC is unverified"}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {isEditingProfile ? (
              <>
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                  Profile picture
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    disabled={isUploadingAvatar}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      if (!["image/jpeg", "image/png"].includes(file.type)) {
                        setAvatarUploadError(
                          "Only JPEG or PNG images are allowed.",
                        );
                        return;
                      }
                      uploadFile({
                        file,
                        folder: "avatar",
                        setError: setAvatarUploadError,
                        setUploading: setIsUploadingAvatar,
                        onUploaded: (publicUrl) =>
                          setProfile((prev) => ({
                            ...prev,
                            profilePicture: publicUrl,
                          })),
                      });
                    }}
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                  />
                  {avatarUploadError && (
                    <span className="text-xs font-medium text-red-600">
                      {avatarUploadError}
                    </span>
                  )}
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                  First name
                  <input
                    value={profile.firstName}
                    onChange={(event) =>
                      setProfile((prev) => ({
                        ...prev,
                        firstName: event.target.value,
                        fullName: `${event.target.value} ${prev.lastName}`.trim(),
                      }))
                    }
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                  Last name
                  <input
                    value={profile.lastName}
                    onChange={(event) =>
                      setProfile((prev) => ({
                        ...prev,
                        lastName: event.target.value,
                        fullName: `${prev.firstName} ${event.target.value}`.trim(),
                      }))
                    }
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#0c0c0c]">
                  KYC status
                  <select
                    value={profile.kycStatus ? "verified" : "pending"}
                    onChange={(event) =>
                      setProfile((prev) => {
                        const nextStatus = event.target.value === "verified";
                        setKycStatus(nextStatus);
                        return {
                          ...prev,
                          kycStatus: nextStatus,
                        };
                      })
                    }
                    className="rounded-2xl border border-black/10 bg-[#f7f8fa] px-4 py-3 text-sm shadow-inner shadow-black/5 focus:outline-none focus:ring-2 focus:ring-[#0c0c0c]"
                  >
                    <option value="pending">Not verified</option>
                    <option value="verified">Verified</option>
                  </select>
                </label>
                {profile.role !== "admin" &&
                  !profile.kycStatus &&
                  renderKycDocumentInput()}
              </>
            ) : (
              <>
                <div className="rounded-[20px] border border-black/5 bg-white px-4 py-3 text-sm">
                  <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                    Profile picture
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#dfff3f] via-[#c5f63b] to-[#0c0c0c] text-xs font-semibold text-[#0c0c0c]">
                      {profile.profilePicture ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={profile.profilePicture}
                          alt={profile.fullName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        profile.initials
                      )}
                    </div>
                    <span className="font-semibold text-[#0c0c0c]">
                      {profile.profilePicture ? "On file" : "—"}
                    </span>
                  </div>
                </div>
                <div className="rounded-[20px] border border-black/5 bg-white px-4 py-3 text-sm">
                  <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                    First name
                  </p>
                  <p className="mt-2 font-semibold text-[#0c0c0c]">
                    {profile.firstName || "—"}
                  </p>
                </div>
                <div className="rounded-[20px] border border-black/5 bg-white px-4 py-3 text-sm">
                  <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                    Last name
                  </p>
                  <p className="mt-2 font-semibold text-[#0c0c0c]">
                    {profile.lastName || "—"}
                  </p>
                </div>
                {profile.role !== "admin" && (
                  <>
                    <div className="rounded-[20px] border border-black/5 bg-white px-4 py-3 text-sm">
                      <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                        KYC status
                      </p>
                      <p className="mt-2 font-semibold text-[#0c0c0c]">
                        {profile.kycStatus ? "Verified" : "Not verified"}
                      </p>
                    </div>
                    {!profile.kycStatus && renderKycDocumentInput()}
                    <div className="rounded-[20px] border border-black/5 bg-white px-4 py-3 text-sm">
                      <p className="text-xs uppercase tracking-[0.3em] text-[#7d838d]">
                        KYC document
                      </p>
                      <p className="mt-2 font-semibold text-[#0c0c0c]">
                        {profile.kycDocument ? (
                          <a
                            href={profile.kycDocument}
                            target="_blank"
                            rel="noreferrer"
                            className="underline underline-offset-4"
                          >
                            View document
                          </a>
                        ) : (
                          "—"
                        )}
                      </p>
                    </div>
                  </>
                )}
              </>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {isEditingProfile ? (
              <Button
                className="flex-1 rounded-full bg-[#0c0c0c] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#111]"
                onClick={() => setIsEditingProfile(false)}
              >
                Save
              </Button>
            ) : (
              <Button
                className="flex-1 rounded-full bg-[#0c0c0c] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#111]"
                onClick={() => setIsEditingProfile(true)}
              >
                Edit
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DashboardShell;
