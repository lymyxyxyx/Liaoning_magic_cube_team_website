import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { TopicsAdminConsole } from "./topics-admin-console";

export default function AdminTopicsPage() {
  return (
    <>
      <PageHero
        label="后台管理"
        title="专题栏目"
        actions={
          <Link className="button" href="/admin">
            返回后台首页
          </Link>
        }
      >
        维护省赛、国赛等长期专题：内容章节、关联赛事、相关新闻、图集与入口链接。
      </PageHero>
      <TopicsAdminConsole />
    </>
  );
}
