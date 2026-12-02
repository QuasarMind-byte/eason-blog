import { type Language } from "../i18n";

export interface Project {
  name: string;
  description: string;
  url: string;
  icon: string;
  tech: string[];
  status: string;
}

// Example projects. Replace these with your own, or remove the "Projects"
// entry from navigation in src/site.config.json if you don't need the page.
export function getProjects(lang: Language): Project[] {
  const description =
    lang === "zh"
      ? "本站使用的博客模板：基于 Astro 构建、多语言、以内容为核心。"
      : lang === "es"
        ? "La plantilla de blog con la que está hecho este sitio: Astro, multilingüe y centrada en el contenido."
        : "The blog template this site is built with: Astro, multilingual, and content-first.";
  const status =
    lang === "zh"
      ? "示例项目"
      : lang === "es"
        ? "Plantilla de ejemplo"
        : "Example project";
  const demoDescription =
    lang === "zh"
      ? "一个演示用的项目卡片：把名称、链接和内容替换成你自己的项目即可。"
      : lang === "es"
        ? "Una tarjeta de proyecto de demostración: sustituye el nombre, el enlace y el contenido por los de tu propio proyecto."
        : "A demo project card: swap the name, link, and copy for your own project.";
  return [
    {
      name: "Grimorio",
      description,
      url: "https://github.com/QuasarMind-byte",
      icon: "icon-[simple-icons--astro]",
      tech: ["Astro", "Vue", "TypeScript"],
      status,
    },
    {
      name: "Nebula Demo",
      description: demoDescription,
      url: "https://example.com/",
      icon: "icon-[lucide--rocket]",
      tech: ["Vue", "TypeScript", "Vite"],
      status,
    },
  ];
}
