import { ConsentBanner } from '@/components/layout/ConsentBanner';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { MobileNav } from '@/components/layout/MobileNav';
import { Preloader } from '@/components/layout/Preloader';
import { StructuredData } from '@/components/layout/StructuredData';
import { ThemeSync } from '@/components/layout/ThemeSync';
import { CheckoutModal } from '@/components/order/CheckoutModal';
import { MobileOrderBar } from '@/components/order/MobileOrderBar';
import { QuickView } from '@/components/product/QuickView';
import { BagDrawer } from '@/components/shopping/BagDrawer';
import { Toast } from '@/components/ui/Toast';
import { BundlesSection } from '@/sections/BundlesSection';
import { CollectionSection } from '@/sections/CollectionSection';
import { ContactSection } from '@/sections/ContactSection';
import { CraftSection } from '@/sections/CraftSection';
import { ExperienceSection } from '@/sections/ExperienceSection';
import { FaqSection } from '@/sections/FaqSection';
import { NotesSection } from '@/sections/NotesSection';
import { ProductDetailsSection } from '@/sections/ProductDetailsSection';
import { ReviewsSection } from '@/sections/ReviewsSection';
import { ShowcaseSection } from '@/sections/ShowcaseSection';
import { StorySection } from '@/sections/StorySection';

export const App = () => (
  <>
    <ThemeSync />
    <StructuredData />
    <Preloader />
    <Header />
    <main id="main">
      <ExperienceSection />
      <CollectionSection />
      <ProductDetailsSection />
      <NotesSection />
      <CraftSection />
      <ShowcaseSection />
      <BundlesSection />
      <ReviewsSection />
      <StorySection />
      <FaqSection />
      <ContactSection />
    </main>
    <Footer />
    <BagDrawer />
    <CheckoutModal />
    <QuickView />
    <MobileNav />
    <MobileOrderBar />
    <Toast />
    <ConsentBanner />
  </>
);
