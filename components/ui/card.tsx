import Link from "next/link";
import type { HTMLAttributes, ReactNode } from "react";

/**
 * 卡片基元：统一的"细边框 + 轻投影 + 10px 圆角"表面容器。
 * 颜色全部走 CSS 变量，暗色模式自动适配。
 */

function uiClass(base: string, extra?: string) {
  return [base, extra].filter(Boolean).join(" ");
}

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  /** 去掉内边距（用于整块列表/表格直接嵌入卡片）。 */
  flush?: boolean;
};

export function Card({ flush, className, ...rest }: CardProps) {
  return (
    <div
      className={uiClass(flush ? "ui-card ui-card--flush" : "ui-card", className)}
      {...rest}
    />
  );
}

export type CardLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
};

/** 整卡可点击：hover 时边框变蓝。 */
export function CardLink({ href, children, className, ...rest }: CardLinkProps) {
  return (
    <Link href={href} className={uiClass("ui-card ui-card--link", className)} {...rest}>
      {children}
    </Link>
  );
}

/** 卡片内标题行：小号大写标签 + 标题。 */
export function CardHeading({ label, title }: { label?: string; title: ReactNode }) {
  return (
    <div className="ui-card-heading">
      {label ? <span className="eyebrow">{label}</span> : null}
      <strong>{title}</strong>
    </div>
  );
}
