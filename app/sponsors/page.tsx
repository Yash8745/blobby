import type { Metadata } from "next";
import Band from "@/src/components/Band";
import Faq from "@/src/components/Faq";
import Footer from "@/src/components/Footer";
import FormatCard from "@/src/components/FormatCard";
import Header from "@/src/components/Header";
import Pill from "@/src/components/Pill";
import StatBlock from "@/src/components/StatBlock";
import Steps from "@/src/components/Steps";
import { withBase } from "@/src/lib/base";
import { getResources } from "@/src/lib/catalog";
import { getFormats, getSite, getStats } from "@/src/lib/content";
import { linkProps } from "@/src/lib/link";
import { SITE_URL, shareCards } from "@/src/lib/share";

export const metadata: Metadata = {
  title: "Sponsor Blobby",
  description:
    "Sponsor a 30-second reel on AI news, seen by developers and people who use AI tools.",
  ...shareCards(`${SITE_URL}sponsors/`),
};

const QUESTIONS = [
  ["What does it cost?", "Tell us what you want to promote and we send you a price."],
  ["Who writes the reel?", "We do, and you approve the script before we make it."],
  ["Will it be marked as an ad?", "Yes. Sponsored reels carry Instagram's paid partnership label."],
  ["Do you take every sponsor?", "No. We only sponsor products we have tried."],
];

export default function Sponsors() {
  const { show, items } = getStats();
  const reels = getResources().filter((reel) => reel.hasOwnLink && reel.poster).slice(0, 3);
  const askPill = (
    <Pill href={`mailto:${getSite().email}?subject=Blobby%20sponsorship`} variant="free">
      Ask about a slot
    </Pill>
  );
  return (
    <>
      <Header />
      <main>
        <Band tone="paper" pad="hero">
          <div className="sponsor-hero">
            <div className="sponsor-hero-text">
              <h1>Put your product in front of people who follow AI.</h1>
              <p>
                Blobby makes 30-second reels on AI news for developers and people who use AI tools. Yours can be one of
                them.
              </p>
              {askPill}
            </div>
            <ul className="sponsor-reels" aria-label="Reels we have made">
              {reels.map((reel) => (
                <li key={reel.slug}>
                  <a aria-label={`Watch on Instagram: ${reel.title}`} {...linkProps(reel.instagramUrl)}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized */}
                    <img src={withBase(reel.poster!)} alt="" width={720} height={1280} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Band>
        <Band tone="sky">
          <h2>Three ways to be in it</h2>
          <div className="formats">
            {getFormats().map((format) => (
              <FormatCard key={format.name} {...format} />
            ))}
          </div>
        </Band>
        {show && (
          <Band tone="paper">
            <h2>Our numbers</h2>
            <div className="stats">
              {items.map((item) => (
                <StatBlock key={item.label} {...item} />
              ))}
            </div>
          </Band>
        )}
        <Band tone="paper">
          <h2>From your email to the results</h2>
          <Steps />
        </Band>
        <Band tone="sky">
          <h2>Good to know</h2>
          <Faq questions={QUESTIONS} />
          {askPill}
        </Band>
      </main>
      <Footer />
    </>
  );
}
