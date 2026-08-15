"use client";

import dynamic from "next/dynamic";
import styles from "./Showcase.module.css";

const ShowcaseApp = dynamic(() => import("./ShowcaseApp"), {
  ssr: false,
  loading: () => <div className={styles.loading}>LOADING</div>,
});

export default function ShowcaseHome() {
  return <ShowcaseApp />;
}
