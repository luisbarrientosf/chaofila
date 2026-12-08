import { FloatingHelpButton } from './components/FloatingHelpButton'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { ContactSection } from './sections/ContactSection'
import { HeroSection } from './sections/HeroSection'
import { HowItWorksSection } from './sections/HowItWorksSection'
import { PricingSection } from './sections/PricingSection'
import { ReservationSection } from './sections/ReservationSection'
import { ServiceSection } from './sections/ServiceSection'

export function App() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <ServiceSection />
        <PricingSection />
        <HowItWorksSection />
        <ReservationSection />
        <ContactSection />
      </main>
      <Footer />
      <FloatingHelpButton />
    </>
  )
}
