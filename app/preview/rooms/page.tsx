import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RoomsPreview from "@/components/rooms/RoomsPreview";

export const metadata: Metadata = {
  title: "Room preview · Marek Klenotič",
  robots: { index: false, follow: false },
};

export default function RoomPreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <RoomsPreview />;
}
