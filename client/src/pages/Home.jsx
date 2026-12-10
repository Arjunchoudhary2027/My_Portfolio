import { usePortfolio } from '../context/PortfolioContext';
import Seo from '../components/ui/Seo';
import { PageSkeleton } from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';
import Hero from '../components/sections/Hero';
import About from '../components/sections/About';
import Skills from '../components/sections/Skills';
import Projects from '../components/sections/Projects';
import Experience from '../components/sections/Experience';
import Education from '../components/sections/Education';
import Coding from '../components/sections/Coding';
import Services from '../components/sections/Services';
import Process from '../components/sections/Process';
import Testimonials from '../components/sections/Testimonials';
import BlogPreview from '../components/sections/BlogPreview';
import Contact from '../components/sections/Contact';

export default function Home() {
  const { data, loading, error, reload } = usePortfolio();
  if (loading && !data) return <PageSkeleton />;
  if (error && !data) return <div className="container-x py-32"><ErrorState message={error} onRetry={reload} /></div>;

  const settings = data.settings;
  if (settings?.maintenanceMode) {
    return <div className="grid min-h-[70vh] place-items-center px-6 text-center"><div><h1 className="text-3xl font-bold">Back soon</h1><p className="mt-2 text-muted">This portfolio is being updated. Please check back shortly.</p></div></div>;
  }

  return (
    <>
      <Seo path="/" />
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Experience />
      <Education />
      {settings?.showCodingProfiles !== false && <Coding />}
      {settings?.showServices !== false && <Services />}
      {settings?.showProcess !== false && <Process />}
      <Testimonials />
      <BlogPreview />
      <Contact />
    </>
  );
}
