"use client";

import { useKycStatus } from "@/components/providers/KycStatusProvider";

const KycBanner = ({ isAdmin = false }: { isAdmin?: boolean }) => {
  const { kycStatus } = useKycStatus();

  if (isAdmin || kycStatus) {
    return null;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-orange-500/20 bg-orange-500/10 py-3 text-orange-200 shadow-inner shadow-orange-500/5">
      <div className="kyc-slide inline-block whitespace-nowrap px-6 text-sm font-semibold uppercase tracking-[0.3em]">
        KYC is unverified • KYC is unverified • KYC is unverified •
      </div>
      <style jsx>{`
        @keyframes slide-left {
          0% {
            transform: translateX(100%);
          }
          100% {
            transform: translateX(-100%);
          }
        }

        .kyc-slide {
          animation: slide-left 12s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default KycBanner;
