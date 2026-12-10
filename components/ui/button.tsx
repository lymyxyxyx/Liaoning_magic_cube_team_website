import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

/**
 * 全站按钮基元：样式来自 globals 时代的 .button 体系，这里只做类型化封装。
 *
 * - <Button>       渲染原生 <button>（type 默认 "button"）
 * - <ButtonLink>   渲染 next/link 的 <a>
 *
 * variant 映射：
 *   default → .button          primary → .button.primary
 *   ghost   → .button--ghost   danger   → .button--danger
 */

export type ButtonVariant = "default" | "primary" | "ghost" | "danger";
export type ButtonSize = "md" | "sm";

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  default: "button",
  primary: "button primary",
  ghost: "button button--ghost",
  danger: "button button--danger"
};

function buttonClass(variant: ButtonVariant, size: ButtonSize, extra?: string) {
  return [VARIANT_CLASS[variant], size === "sm" ? "button--sm" : "", extra]
    .filter(Boolean)
    .join(" ");
}

type SharedProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
};

export type ButtonProps = SharedProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
    className?: string;
  };

export function Button({
  variant = "default",
  size = "md",
  className,
  type = "button",
  ...rest
}: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...rest} />;
}

export type ButtonLinkProps = SharedProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children"> & {
    href: string;
    className?: string;
  };

export function ButtonLink({ variant = "default", size = "md", className, href, ...rest }: ButtonLinkProps) {
  return <Link href={href} className={buttonClass(variant, size, className)} {...rest} />;
}
