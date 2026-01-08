"use client";

import { createContext, useContext, useMemo, useState } from "react";

type KycStatusContextValue = {
  kycStatus: boolean;
  setKycStatus: (value: boolean) => void;
};

const KycStatusContext = createContext<KycStatusContextValue | undefined>(
  undefined,
);

export const KycStatusProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [kycStatus, setKycStatus] = useState(false);
  const value = useMemo(() => ({ kycStatus, setKycStatus }), [kycStatus]);

  return (
    <KycStatusContext.Provider value={value}>
      {children}
    </KycStatusContext.Provider>
  );
};

export const useKycStatus = () => {
  const context = useContext(KycStatusContext);
  if (!context) {
    throw new Error("useKycStatus must be used within KycStatusProvider");
  }
  return context;
};
