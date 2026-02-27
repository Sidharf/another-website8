"use client";

import React, { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import Header from "@/components/features/header";
import SocialMedia from "@/components/features/socialmedia";
import type { StaggeredMenuItem } from "@/components/features/menu";

const Menu = dynamic(() => import("@/components/features/menu"), {
  ssr: false,
});

const Squares = dynamic(
  () => import("@/components/screens/S1/Squares"),
  { ssr: false }
);

const SnowGlobeFeature = dynamic(
  () => import("@/components/features/snowglobe"),
  { ssr: false }
);

const titleMap: Record<string, string> = {
  Home: "Hello World",
  About: "About Us",
  Services: "Our Services",
  Contact: "Get In Touch",
};

export default function Home() {
  const [title, setTitle] = useState("Hello World");

  const handleMenuItemClick = useCallback((item: StaggeredMenuItem) => {
    setTitle(titleMap[item.label] || item.label);
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* Background layer */}
      <div className="absolute inset-0 z-0">
        <Squares
          speed={0.5}
          squareSize={40}
          direction="diagonal"
          borderColor="#450d72"
          hoverFillColor="#6c6b8e"
        />
      </div>

      {/* Content layer */}
      <div className="relative z-10 flex flex-col w-full h-full">
        {/* Top bar */}
        <div className="flex items-center justify-between px-8 pt-6 pb-4">
          {/* Top-left: (menu button is fixed via the Menu component) */}
          <div className="w-1/3" />

          {/* Top-center: Header */}
          <div className="w-1/3 flex justify-center">
            <Header key={title} title={title} />
          </div>

          {/* Top-right: Social Media */}
          <div className="w-1/3 flex justify-end">
            <SocialMedia />
          </div>
        </div>

        {/* Center: Snowglobe */}
        <div className="flex-1 flex items-center justify-center">
          <div style={{ width: "min(55vh, 70vw)", height: "min(55vh, 70vw)" }}>
            <SnowGlobeFeature />
          </div>
        </div>
      </div>

      {/* Menu overlay (fixed positioned) */}
      <Menu onItemClick={handleMenuItemClick} />
    </div>
  );
}
