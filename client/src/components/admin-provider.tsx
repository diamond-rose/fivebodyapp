import { createContext, useContext, useState, type ReactNode } from "react";

interface AdminContextValue {
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  isAdmin: boolean;
}

const AdminContext = createContext<AdminContextValue | undefined>(undefined);

// NOTE: In-memory only (React state) for the duration of the tab — localStorage
// and cookies are blocked in this sandboxed preview. There is no dedicated
// verify endpoint; the token is stored here optimistically and any subsequent
// admin API call passing a wrong token will simply 401, surfaced as an error toast.
export function AdminProvider({ children }: { children: ReactNode }) {
  const [adminToken, setAdminToken] = useState<string | null>(null);

  return (
    <AdminContext.Provider value={{ adminToken, setAdminToken, isAdmin: !!adminToken }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within AdminProvider");
  return ctx;
}
