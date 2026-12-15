import React from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import Experience from "@/components/Experience";
import Gallery from "@/components/Gallery";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import {
  getDynamicProjects,
  getDynamicGallery,
  getDynamicSkills,
  getDynamicExperiences,
  getDynamicProfile,
} from "@/lib/data-fetcher";

// Next.js ISR: Revalidate page periodically & on revalidateTag triggers
export const revalidate = 60;

export default async function Home() {
  const [projects, gallery, skills, experiences, profile] = await Promise.all([
    getDynamicProjects(),
    getDynamicGallery(),
    getDynamicSkills(),
    getDynamicExperiences(),
    getDynamicProfile(),
  ]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-md focus:bg-[#B83B14] focus:text-white dark:focus:bg-[#E85D2F] dark:focus:text-[#111315] focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Hero profile={profile} projectCount={projects.length} />
        <Projects items={projects} />
        <Skills items={skills} />
        <Experience items={experiences} />
        <Gallery items={gallery} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
