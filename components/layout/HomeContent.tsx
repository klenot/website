"use client";

import type { ReactNode } from "react";
import { ViewModeProvider } from "@/hooks/useViewMode";
import ForMachinesView from "@/components/sections/ForMachinesView";
import Workboard from "@/components/sections/Workboard";
import Footer from "@/components/layout/Footer";
import styles from "./HomeContent.module.css";

export default function HomeContent({
  blogSection,
  projectsSection,
}: {
  blogSection: ReactNode;
  projectsSection: ReactNode;
}) {
  return (
    <ViewModeProvider>
      <div className="flex min-h-dvh flex-1 flex-col">
        <ForMachinesView />
        <main className={`${styles.homepage} flex-1 bg-white`}>
          <Workboard />
          <div className={styles.sections}>
            {projectsSection}
            {blogSection}
          </div>
          <Footer />
        </main>
      </div>
    </ViewModeProvider>
  );
}
