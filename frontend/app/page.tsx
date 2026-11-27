import HeroSection from "@/components/home/HeroSection";
import PopularCategories from "@/components/home/PopularCategories";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import TrustedStores from "@/components/home/TrustedStores";
import WhyChoose from "@/components/home/WhyChoose";
import TelegramShopping from "@/components/home/TelegramShopping";
import BecomeSeller from "@/components/home/BecomeSeller";
import FooterSection from "@/components/home/FooterSection";

export default function Home() {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <PopularCategories />
      <FeaturedProducts />
      <TrustedStores />
      <WhyChoose />
      <TelegramShopping />
      <BecomeSeller />
      <FooterSection />
    </div>
  );
}
