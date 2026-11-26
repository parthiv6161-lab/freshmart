import { Hero } from "@/components/Hero";
import { HomeSections } from "@/components/HomeSections";
import { ProduceIntro } from "@/components/ProduceIntro";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-cream-50">
      <ProduceIntro />
      <Hero />
      <HomeSections />
    </main>
  );
}
