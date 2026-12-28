import type { Metadata } from "next";
import PanelClient from "@/components/PanelClient";
import { isPanelAuthenticated } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Panel — Candy Linux",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PanelPage() {
  const authed = await isPanelAuthenticated();
  return <PanelClient initialAuth={authed} />;
}
