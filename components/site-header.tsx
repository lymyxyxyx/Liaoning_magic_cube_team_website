"use client";

import Link from "next/link";
import { type SyntheticEvent, useEffect, useRef } from "react";
import { Shield, ChevronDown, Menu, X } from "lucide-react";
import { mainNav } from "@/lib/nav";

export function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null);

  function closeMenus() {
    headerRef.current?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((item) => {
      item.open = false;
    });
  }

  function closePeerMenus(current: HTMLDetailsElement) {
    headerRef.current?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((item) => {
      if (item !== current && item.parentElement === current.parentElement) {
        item.open = false;
      }
    });
  }

  function handleDetailsToggle(event: SyntheticEvent<HTMLDetailsElement>) {
    if (event.currentTarget.open) closePeerMenus(event.currentTarget);
  }

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Node && !headerRef.current?.contains(target)) closeMenus();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeMenus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header className="site-header" ref={headerRef}>
      <Link className="brand" href="/" onClick={closeMenus}>
        <span className="brand-mark" aria-hidden="true">
          <Shield size={20} />
        </span>
        <span>
          <strong>辽宁地区魔方信息查询网</strong>
          <small>排名、赛事与档案查询</small>
        </span>
      </Link>
      <nav className="main-nav" aria-label="主导航">
        {mainNav.map((item) => {
          const hasChildren = item.children && item.children.length > 0;

          if (!hasChildren) {
            return (
              <Link href={item.href || "/"} key={item.label} onClick={closeMenus}>
                {item.label}
              </Link>
            );
          }

          return (
            <details className="nav-dropdown" key={item.label} onToggle={handleDetailsToggle}>
              <summary>
                {item.label}
                <ChevronDown size={16} />
              </summary>
              <div className="nav-dropdown-menu">
                {item.children?.map((child) => (
                  <Link key={child.href} href={child.href} onClick={closeMenus}>
                    {child.label}
                  </Link>
                ))}
              </div>
            </details>
          );
        })}
      </nav>
      <details className="mobile-nav" onToggle={handleDetailsToggle}>
        <summary>
          <Menu size={17} />
          菜单
        </summary>
        <div className="mobile-nav-panel">
          <button className="mobile-nav-close" type="button" onClick={closeMenus}>
            <X size={16} />
            关闭菜单
          </button>
          {mainNav.map((item) => {
            const hasChildren = item.children && item.children.length > 0;

            if (!hasChildren) {
              return (
                <Link href={item.href || "/"} key={item.label} onClick={closeMenus}>
                  {item.label}
                </Link>
              );
            }

            return (
              <details className="mobile-nav-group" key={item.label} onToggle={handleDetailsToggle}>
                <summary>
                  {item.label}
                  <ChevronDown size={15} />
                </summary>
                <div>
                  {item.children?.map((child) => (
                    <Link key={child.href} href={child.href} onClick={closeMenus}>
                      {child.label}
                    </Link>
                  ))}
                </div>
              </details>
            );
          })}
        </div>
      </details>
    </header>
  );
}
