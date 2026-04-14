export const metadata = {
  title: "Admin Dashboard - IME Roleplay Transfer Market",
  description: "Admin panel for managing IME Roleplay Transfer Market",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-950">
      {children}
    </div>
  );
}
