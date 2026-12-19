import type { ReactNode } from "react";

import { AppDataProvider } from "@/context/AppDataContext";
import { AppStatusProvider } from "@/context/AppStatusContext";
import { AuthProvider } from "@/context/AuthContext";
import { QueueProvider } from "@/context/QueueContext";
import { ReportsProvider } from "@/context/ReportsContext";
import { SetupsProvider } from "@/context/SetupsContext";

type TAppProviderProps = { children: ReactNode };

export default function AppProvider({ children }: TAppProviderProps) {
  return (
    <AppDataProvider>
      <AppStatusProvider>
        <AuthProvider>
          <SetupsProvider>
            <QueueProvider>
              <ReportsProvider>{children}</ReportsProvider>
            </QueueProvider>
          </SetupsProvider>
        </AuthProvider>
      </AppStatusProvider>
    </AppDataProvider>
  );
}
