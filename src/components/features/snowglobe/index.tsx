"use client";

import React, { Suspense } from "react";
import dynamic from "next/dynamic";

const SnowGlobe = dynamic(() => import("./SnowGlobe"), {
  ssr: false,
});

const SnowGlobeFeature: React.FC = () => {
  return (
    <div className="flex items-center justify-center" style={{ width: "100%", height: "100%" }}>
      <Suspense
        fallback={
          <div className="flex items-center justify-center text-white/40 text-sm">
            Loading Snow Globe...
          </div>
        }
      >
        <SnowGlobe />
      </Suspense>
    </div>
  );
};

export default SnowGlobeFeature;
