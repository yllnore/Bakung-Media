import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div suppressHydrationWarning>
      <div suppressHydrationWarning>
        <Header />
      </div>
      <main className="flex-1 w-full max-w-7xl mx-auto" suppressHydrationWarning>
        {children}
      </main>
      <div suppressHydrationWarning>
        <Footer />
      </div>
    </div>
  );
}
