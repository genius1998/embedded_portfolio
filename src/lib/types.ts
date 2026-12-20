export type PublicLink = { label: string; url: string };
export type RecordEntry = { title: string; period: string; description: string; link?: PublicLink; links?: PublicLink[] };
export type SubSection = { title: string; body: string; code?: string; image?: string; imageAlt?: string };
export type Section = SubSection & { subsections?: SubSection[] };
export type Project = {
  id: string; name: string; category: string; period: string; role: string;
  title: string; accent: string; summary: string; stack: string[]; links: PublicLink[];
  image: string; imageAlt: string; art: "orbit" | "layers" | "flow" | "nand" | "signal" | "quantization" | "none";
  artLabels: string[]; sections: Section[];
  video?: string; videoAlt?: string;
};
export type SubProject = {
  id: string; name: string; category: string; period: string; summary: string;
  stack: string[]; links: PublicLink[]; image: string; imageAlt: string; sections: Section[];
};
export type HomeLayer = { level: string; name: string; plain: string; proof: string; target: string };
export type TechGroup = { group: string; items: { label: string; color: string; logo: string; logoColor: string }[] };
export type SkillGroup = { group: string; items: string[] };
export type HomeIntro = {
  kicker: string; title: string; accent: string; summary: string; facts: string[]; photo?: string; photoAlt?: string;
  layers: HomeLayer[]; tech: TechGroup[];
  hwsw: { hardware: SkillGroup[]; bridge: string[]; software: SkillGroup[] }; habits: { title: string; body: string; target: string }[];
};
export type WritingPost = {
  title: string; summary: string; url?: string;
  id?: string; category?: string; date?: string; image?: string; imageAlt?: string;
  tags?: string[]; links?: PublicLink[]; sections?: Section[];
};
export type PortfolioData = {
  site: { title: string; description: string; example: boolean };
  profile: {
    name: string; role: string; intro: string; fields: string[]; links: PublicLink[];
    experiences: RecordEntry[]; education: RecordEntry[]; awards: RecordEntry[];
  };
  home?: HomeIntro;
  projects: Project[];
  others: SubProject[];
  skills: { name: string; usage: string }[];
  writing: WritingPost[];
};
