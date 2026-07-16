import { Navbar } from "@/features/landing/navbar";
import { Hero } from "@/features/landing/hero";
import { Features } from "@/features/landing/features";
import { FAQ } from "@/features/landing/faq";
import { Footer } from "@/features/landing/footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Features />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
