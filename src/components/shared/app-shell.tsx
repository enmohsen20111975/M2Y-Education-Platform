import { LocaleProvider } from "@/components/shared/shell/locale-provider";
import { NavBar, ShellFooter } from "@/components/shared/shell/nav-bar";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <LocaleProvider>
      <div className="flex min-h-screen flex-col">
        <NavBar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>
        <ShellFooter />
      </div>
    </LocaleProvider>
  );
}
