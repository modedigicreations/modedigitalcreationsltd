import type { Metadata } from "next";
import { CtaBand } from "@/components/site/CtaBand";
import { PageHero } from "@/components/site/PageHero";
import { ProductExplorer } from "@/components/site/ProductExplorer";
import { products } from "@/lib/content";

export const metadata: Metadata = {
  title: "Products",
  description: `The ${products.length} products built and run by MODE Digital Creations: school management, CBT practice, coding club, hospital and law-firm software, wallet, hosting, media and more.`,
};

export default function ProductsPage() {
  return (
    <>
      <PageHero
        eyebrow="Our products"
        title={<>Software we build, run and <span className="text-gradient">stand behind</span></>}
        intro="Every product below is live and maintained by our team in Port Harcourt. Pick a sector to filter, or open a product to see what it does."
      />
      <section className="container-x py-16 lg:py-20">
        <ProductExplorer />
      </section>
      <CtaBand />
    </>
  );
}
