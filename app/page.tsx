import React from "react";
import PortfolioHeader from "@presentation/features/portfolio/components/PortfolioHeader";
import PortfolioHero from "@presentation/features/portfolio/components/PortfolioHero";
import PortfolioProjectsSection from "@presentation/features/portfolio/components/PortfolioProjectsSection";
import PortfolioSkillsSection from "@presentation/features/portfolio/components/PortfolioSkillsSection";
import PortfolioExperienceSection from "@presentation/features/portfolio/components/PortfolioExperienceSection";
import PortfolioGallerySection from "@presentation/features/portfolio/components/PortfolioGallerySection";
import PortfolioContactSection from "@presentation/features/portfolio/components/PortfolioContactSection";
import PortfolioFooter from "@presentation/features/portfolio/components/PortfolioFooter";
import { createPortfolioContainer } from "@composition/PortfolioContainer";

export const dynamic = 'force-dynamic';

export default async function Home() {
  const { projects, gallery, skills, experiences, profile, categories } =
    await createPortfolioContainer().overviewUseCase.execute();

  const projectCategories = categories.filter((c) => c.section === 'projects');
  const skillCategories = categories.filter((c) => c.section === 'skills');

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-md focus:bg-[#B83B14] focus:text-white dark:focus:bg-[#E85D2F] dark:focus:text-[#111315] focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>
      <PortfolioHeader />
      <main id="main-content" tabIndex={-1}>
        <PortfolioHero profile={profile} projectCount={projects.length} />
        <PortfolioProjectsSection items={projects} categories={projectCategories} />
        <PortfolioSkillsSection items={skills} categories={skillCategories} />
        <PortfolioExperienceSection items={experiences} />
        <PortfolioGallerySection items={gallery} />
        <PortfolioContactSection />
      </main>
      <PortfolioFooter />
    </>
  );
}
