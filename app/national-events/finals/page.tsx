import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { FinalsClient } from "./finals-client";
import { FinalsParticipants } from "./participants";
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
      <section className={`container ${styles.summary}`} aria-labelledby="finals-summary-heading">
        <h2 id="finals-summary-heading">辽宁代表队成绩统计</h2>
        <p>两天成绩按项目及名次统计，团体按队伍计数。</p>
        <div className={styles.summaryScroll}>
          <table className={styles.summaryTable}>
            <thead><tr><th scope="col">项目</th><th scope="col">第 1 名</th><th scope="col">第 2 名</th><th scope="col">第 3 名</th><th scope="col">第 4–8 名</th><th scope="col">合计</th></tr></thead>
            <tbody>
              <tr><th scope="row">个人单项</th><td>8</td><td>10</td><td>3</td><td>25</td><td>46</td></tr>
              <tr><th scope="row">个人全能第一阶段</th><td>3</td><td>1</td><td>2</td><td>6</td><td>12</td></tr>
              <tr><th scope="row">个人全能第二阶段</th><td>0</td><td>0</td><td>0</td><td>3</td><td>3</td></tr>
              <tr><th scope="row">团体决赛</th><td>0</td><td>2</td><td>1</td><td>1</td><td>4</td></tr>
            </tbody>
            <tfoot><tr><th scope="row">合计</th><td>11</td><td>13</td><td>6</td><td>35</td><td>65</td></tr></tfoot>
          </table>
        </div>
        <p className={styles.summaryNote}>个人全能第一、第二阶段分别计数；男团第四名按补充信息计入，原始公告仅列出前三名。</p>
      </section>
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
      <FinalsParticipants />
      <FinalsClient />
    </>
  );
}
