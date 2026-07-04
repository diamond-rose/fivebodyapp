import { createContext, useContext, useState, type ReactNode } from "react";
import type { Customer } from "@shared/schema";

interface CustomerContextValue {
  customer: Customer | null;
  sessionToken: string | null;
  setSession: (customer: Customer | null, sessionToken: string | null) => void;
  setCustomer: (customer: Customer | null) => void;
  isLoggedIn: boolean;
}

const CustomerContext = createContext<CustomerContextValue | undefined>(undefined);

// NOTE: Session lives in memory only (React state) for the duration of the tab —
// localStorage/cookies are blocked in this sandboxed preview. Logging in again
// after a full page reload is expected in preview; a real deployment would add
// a persistent session cookie via the backend.
export function CustomerProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomerState] = useState<Customer | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);

  const setSession = (nextCustomer: Customer | null, nextSessionToken: string | null) => {
    setCustomerState(nextCustomer);
    setSessionToken(nextSessionToken);
  };

  // Kept for call sites that only update the customer profile fields
  // (e.g. after editing name/bio) without changing the active session.
  const setCustomer = (nextCustomer: Customer | null) => {
    setCustomerState(nextCustomer);
    if (!nextCustomer) setSessionToken(null);
  };

  return (
    <CustomerContext.Provider value={{ customer, sessionToken, setSession, setCustomer, isLoggedIn: !!customer }}>
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const ctx = useContext(CustomerContext);
  if (!ctx) throw new Error("useCustomer must be used within CustomerProvider");
  return ctx;
}
