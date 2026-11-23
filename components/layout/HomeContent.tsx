"use client";

import type { ReactNode } from "react";
import { ViewModeProvider } from "@/hooks/useViewMode";
import ForMachinesView from "@/components/sections/ForMachinesView";
import FirstPanel from "@/components/layout/FirstPanel";
import Footer from "@/components/layout/Footer";
import RoomsPreview from "@/components/rooms/RoomsPreview";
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
          <FirstPanel revealedContent={
            <>
              <div className={styles.sections}>
                {projectsSection}
                {blogSection}
              </div>
              <Footer />
            </>
          }>
            <RoomsPreview embedded />
          </FirstPanel>
        </main>
      </div>
    </ViewModeProvider>
  );
}
