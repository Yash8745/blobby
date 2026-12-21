import type { Metadata } from "next";
import Band from "@/src/components/Band";
import Faq from "@/src/components/Faq";
import Footer from "@/src/components/Footer";
import FormatCard from "@/src/components/FormatCard";
import Header from "@/src/components/Header";
import Pill from "@/src/components/Pill";
import StatBlock from "@/src/components/StatBlock";
import Steps from "@/src/components/Steps";
import { getFormats, getSite, getStats } from "@/src/lib/content";
import { SITE_URL, shareCards } from "@/src/lib/share";

export const metadata: Metadata = {
  title: "Sponsor Blobby",
  description:
    "Sponsor a 30-second reel on AI news, seen by developers and people who use AI tools.",
  ...shareCards(`${SITE_URL}sponsors/`),
};

export default function Sponsors() {
  const { show, items } = getStats();
  const askPill = (
    <Pill href={`mailto:${getSite().email}?subject=Blobby%20sponsorship`} variant="brand">
      Ask about a slot
    </Pill>
  );
  return (
    <>
      <Header />
      <main>
        <Band tone="navy" pad="hero">
          <div className="sponsor-hero">
            <h1>
              Put your product in front of people who follow <span className="accent">AI.</span>
            </h1>
            <p>
              Blobby makes 30-second reels on AI news for developers and people who use AI tools.
            </p>
            {askPill}
          </div>
        </Band>
        <Band tone="paper" pad="band">
          <h2>Numbers</h2>
          {show ? (
            <div className="stats">
              {items.map((item) => (
                <StatBlock key={item.label} {...item} />
              ))}
            </div>
          ) : (
            <p className="section-body">
              Numbers are published from 1,000 followers. Ask for the latest.
            </p>
          )}
        </Band>
        <Band tone="navy" pad="band">
          <h2>Formats</h2>
          <div className="formats">
            {getFormats().map((format) => (
              <FormatCard key={format.name} {...format} />
            ))}
          </div>
        </Band>
        <Band tone="paper" pad="band">
          <h2>How it works</h2>
          <Steps />
          <h2 className="rules-title">Rules</h2>
          <div className="section-body">
            <p>We only sponsor products we have tried.</p>
            <p>Sponsored reels carry Instagram&apos;s paid partnership label.</p>
          </div>
        </Band>
        <Band tone="navy" pad="band">
          <h2>FAQ</h2>
          <Faq />
          {askPill}
        </Band>
      </main>
      <Footer />
    </>
  );
}
