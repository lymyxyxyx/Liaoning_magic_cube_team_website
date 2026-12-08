import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { FinalsClient } from "./finals-client";
import styles from "./finals.module.css";

export const metadata: Metadata = { title: "2026 国赛总决赛成绩与赛程" };

const eventPhotos = [
  { file: "liaoning-finals-team-banner.jpg", label: "辽宁队合照", alt: "辽宁魔方代表队在总决赛赛场举横幅合影" },
  { file: "liaoning-finals-team-lobby.jpg", label: "场馆合影", alt: "辽宁魔方代表队在地坛体育馆内合影" },
  { file: "finals-awards-group.jpg", label: "颁奖合影", alt: "总决赛参赛选手与工作人员在颁奖现场合影" },
  { file: "finals-court.jpg", label: "赛场全景", alt: "从看台俯瞰总决赛的蓝色比赛区域" }
];

export default function NationalFinalsPage() {
  return (
    <>
      <PageHero
        label="2026 年中国魔方运动巡回赛"
        title="总决赛成绩"
        actions={<Link href="/national-events" className="button"><ArrowLeft size={16} />国赛专题</Link>}
      >
        北京 · 12 月 5–6 日比赛 · 12 月 4 日报到
      </PageHero>
      <section className={`container ${styles.gallery}`} aria-labelledby="finals-gallery-heading">
        <div className={styles.galleryHeader}>
          <h2 id="finals-gallery-heading">赛场照片</h2>
          <span>左右滑动</span>
        </div>
        <ul className={styles.galleryGrid}>
          {eventPhotos.map(photo => {
            const src = `/national-finals/photos/${photo.file}`;
            return (
              <li key={photo.file}>
                <a className={styles.galleryPhoto} href={src} target="_blank" rel="noreferrer"
                  aria-label={`打开${photo.label}原图`}>
                  <div className={styles.galleryFrame}>
                    <Image src={src} alt={photo.alt} fill sizes="(max-width: 760px) 78vw, 25vw" />
                  </div>
                  <span>{photo.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>
      <FinalsClient />
    </>
  );
}
