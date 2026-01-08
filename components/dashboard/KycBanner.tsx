"use client";

import { useKycStatus } from "@/components/providers/KycStatusProvider";

const KycBanner = ({ isAdmin = false }: { isAdmin?: boolean }) => {
  const { kycStatus } = useKycStatus();

  if (isAdmin || kycStatus) {
    return null;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-black/5 bg-[#fff4f1] py-3 text-[#0c0c0c] shadow-inner shadow-black/5">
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
