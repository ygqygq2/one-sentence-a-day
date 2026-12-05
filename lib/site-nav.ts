import raw from "../public/site-nav.json";

/** 全站导航配置（唯一数据源：public/site-nav.json） */
export type NavItem = {
  id: string;
  label: string;
  icon: string;
  href: string;
  description: string;
};

export type SiteNavConfig = {
  brand: {
    name: string;
    icon: string;
    tagline: string;
    href: string;
  };
  items: NavItem[];
};

export const siteNav = raw as SiteNavConfig;

/** 生产环境部署在 GitHub Pages 子路径下，开发环境为空 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** 站内路径补全 basePath；外链原样返回 */
export function navHref(href: string): string {
  return /^https?:\/\//.test(href) ? href : `${BASE_PATH}${href}`;
}

/** 当前路径是否命中某个导航项（usePathname 返回的路径不含 basePath） */
export function isNavActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/" || pathname === "";
  return pathname === href || pathname.startsWith(`${href}/`);
}
