import type { ReactNode } from "react";
import { getSite } from "../lib/content";
import Band from "./Band";
import Pill from "./Pill";
import TextLink from "./TextLink";

export default function Hero({ toy }: { toy: ReactNode }) {
  const { instagramUrl } = getSite();
  return (
    <Band tone="dark" pad="hero">
      <div className="hero">
        <div>
          <h1>
            AI news, in <span className="accent">30 seconds.</span>
          </h1>
          <p className="hero-sub">
            Short animated reels on what just happened in AI, with the receipts.
          </p>
          <div className="hero-actions">
            <Pill href={instagramUrl} variant="light">
              Follow on Instagram
            </Pill>
            <TextLink href="#reels">Watch the reels</TextLink>
          </div>
        </div>
        <div>{toy}</div>
      </div>
    </Band>
  );
}
