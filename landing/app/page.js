import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TheShift from "@/components/TheShift";
import Services from "@/components/Services";
import Process from "@/components/Process";
import Why from "@/components/Why";
import Work from "@/components/Work";
import Cta from "@/components/Cta";
import Footer from "@/components/Footer";
import StructuredData from "@/components/StructuredData";

export default function Home() {
  return (
    <>
      <StructuredData />
      <Navbar />
      <main>
        <Hero />
        <TheShift />
        <Services />
        <Process />
        <Why />
        <Work />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
