"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import type { HomeIntro, PortfolioData, Project, PublicLink, SkillGroup, SubProject, TechGroup, WritingPost } from "@/lib/types";
import { sitePath } from "@/lib/content";
import { ThemeToggle } from "./theme-toggle";
import { ProjectArt } from "./project-art";
import { ProjectDetail, ProjectSections } from "./project-detail";
import { useReadingChrome } from "@/lib/use-reading-chrome";
import { useVisitLog, VISIT_LOG_URL } from "@/lib/visit-log";
import { VisitNotice } from "./visit-notice";

function Links({ links, button = false }: { links: PublicLink[]; button?: boolean }) {
  return <div className={button ? "public-links link-buttons" : "public-links"}>{links.map((link) => <a key={link.url} href={link.url} {...(link.url.startsWith("https:") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{link.label} <span aria-hidden="true">↗</span></a>)}</div>;
}
function ProjectMetadata({ project }: { project: Project }) {
  return <div className="detail-meta"><p><span className="role-label">내가 맡은 역할</span>{project.role}</p><ul className="tags">{project.stack.map((name) => <li key={name}>{name}</li>)}</ul><Links links={project.links} button /></div>;
}
function OtherCard({ item, onOpen }: { item: SubProject; onOpen: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  return <a className="other-card" href={`#others/${item.id}`} onClick={onOpen}>
    {item.image ? <img src={sitePath(item.image)} alt="" loading="lazy" /> : <span className="other-card-blank" aria-hidden="true" />}
    <span className="other-card-text"><span className="num">{item.category} · {item.period}</span><b>{item.name}</b><span>{item.summary}</span><span className="other-card-tags">{item.stack.join(" · ")}</span></span>
  </a>;
}
function WritingCard({ post, onOpen }: { post: WritingPost; onOpen: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  const inner = <>{post.image ? <img src={sitePath(post.image)} alt="" loading="lazy" /> : <span className="other-card-blank" aria-hidden="true" />}
    <span className="other-card-text"><span className="num">{post.category}{post.category && post.date ? " · " : ""}{post.date && <time className="card-date">{post.date}</time>}</span><b>{post.title}{post.id && post.sections ? "" : " ↗"}</b><span>{post.summary}</span>{post.tags && <span className="other-card-tags">{post.tags.join(" · ")}</span>}</span></>;
  return post.id && post.sections ? <a className="other-card" href={`#writing/${post.id}`} onClick={onOpen}>{inner}</a> : <a className="other-card" href={post.url} target="_blank" rel="noopener noreferrer">{inner}</a>;
}
export function ProjectBody({ project }: { project: Project }) {
  return <div className="project-body"><ProjectMetadata project={project} /><ProjectSections project={project} /></div>;
}
function Accent({ text, accent }: { text: string; accent: string }) {
  const at = accent ? text.indexOf(accent) : -1;
  return at < 0 ? text : <>{text.slice(0, at)}<em>{accent}</em>{text.slice(at + accent.length)}</>;
}
function badgeUrl({ label, color, logo, logoColor }: TechGroup["items"][number]) {
  const text = encodeURIComponent(label.replace(/-/g, "--").replace(/_/g, "__").replace(/ /g, "_"));
  return `https://img.shields.io/badge/${text}-${color}?style=flat-square${logo ? `&logo=${logo}&logoColor=${logoColor}` : ""}`;
}
function TechStack({ groups }: { groups: TechGroup[] }) {
  return <dl className="tech-stack">{groups.map((row) => <div key={row.group}><dt>{row.group}</dt><dd>{row.items.map((item) => <img key={item.label} src={badgeUrl(item)} alt={item.label} height={28} decoding="async" />)}</dd></div>)}</dl>;
}
function SkillPanel({ side, label, name, note, groups }: { side: "hw" | "sw"; label: string; name: string; note: string; groups: SkillGroup[] }) {
  return <section className={`duo-panel duo-${side}`} aria-label={name}>
    <header><b className="num" aria-hidden="true">{label}</b><p><strong>{name}</strong><span>{note}</span></p></header>
    <dl>{groups.map((row) => <div key={row.group}><dt>{row.group}</dt><dd><ul>{row.items.map((item) => <li key={item}>{item}</li>)}</ul></dd></div>)}</dl>
  </section>;
}
function HomeScene({ home, profile, start, onGo }: { home: HomeIntro; profile: PortfolioData["profile"]; start: string; onGo: (event: MouseEvent<HTMLAnchorElement>, key: string) => void }) {
  return <section className="home-scene">
    <header className={home.photo ? "home-head has-photo" : "home-head"}>
      {home.photo && <figure className="home-photo"><img src={sitePath(home.photo)} alt={home.photoAlt || profile.name} width={540} height={720} /><figcaption className="num">{profile.name} · {profile.role}</figcaption></figure>}
      <p className="stage-kicker num"><b>00</b><span>{home.kicker}</span></p>
      <h2 className="home-title"><Accent text={home.title} accent={home.accent} /></h2>
      <p className="home-summary">{home.summary}</p>
      <ul className="home-facts">{home.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
      <div className="home-actions">
        <a className="stage-go" href={`#${start}`} onClick={(e) => onGo(e, start)}>대표 프로젝트 보기 <span aria-hidden="true">→</span></a>
        <a className="stage-go secondary" href="#about" onClick={(e) => onGo(e, "about")}>소개·이력 <span aria-hidden="true">→</span></a>
      </div>
    </header>
    <section className="home-duo" aria-labelledby="home-duo-title">
      <div className="home-stack-head"><h3 id="home-duo-title">하드웨어와 소프트웨어, 양쪽을 다룹니다</h3><a href="#skills" onClick={(e) => onGo(e, "skills")}>기술 스택 자세히 보기 →</a></div>
      <div className="duo">
        <SkillPanel side="hw" label="HW" name="하드웨어" note="손으로 만지고 배선하는 쪽" groups={home.hwsw.hardware} />
        <div className="duo-bridge num"><p>인터페이스</p><span aria-hidden="true">← →</span><ul>{home.hwsw.bridge.map((signal) => <li key={signal}>{signal}</li>)}</ul></div>
        <SkillPanel side="sw" label="SW" name="소프트웨어" note="그 위에서 움직이게 하는 쪽" groups={home.hwsw.software} />
      </div>
    </section>
    <section className="home-stack" aria-labelledby="home-stack-title">
      <div className="home-stack-head"><h3 id="home-stack-title">한 층씩 직접 만들어 본 것들</h3><p>위로 갈수록 눈에 보이는 동작, 아래로 갈수록 칩 안쪽입니다.</p></div>
      <ol className="home-layers">
        {home.layers.map((layer, i) => <li key={layer.target} style={{ "--i": i } as CSSProperties}>
          <a href={`#${layer.target}`} onClick={(e) => onGo(e, layer.target)}>
            <span className="home-layer-level num">{layer.level}</span>
            <span className="home-layer-body"><b>{layer.name}</b><span>{layer.plain}</span></span>
            <span className="home-layer-proof">{layer.proof}<span aria-hidden="true"> →</span></span>
          </a>
        </li>)}
      </ol>
      <p className="home-stack-foot num"><span>보이는 동작</span><span aria-hidden="true">↕</span><span>칩 안의 회로</span></p>
    </section>
    <section className="home-habits" aria-labelledby="home-habits-title">
      <h3 id="home-habits-title">이렇게 일합니다</h3>
      <div>{home.habits.map((habit, i) => <a key={habit.title} href={`#${habit.target}`} onClick={(e) => onGo(e, habit.target)}><span className="num">{String(i + 1).padStart(2, "0")}</span><b>{habit.title}</b><p>{habit.body}</p><em>과정 보기 →</em></a>)}</div>
    </section>
    <footer className="home-foot"><Links links={profile.links} button /></footer>
  </section>;
}
export function Portfolio({ data }: { data: PortfolioData }) {
  const { profile, projects } = data;
  const others = data.others || [];
  const home = data.home;
  const start = projects[0] ? `project/${projects[0].id}` : "about";
  const first = home ? "home" : start;
  const [selected, setSelected] = useState(first);
  const root = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);
  useReadingChrome(root, selected);
  const valid = (key: string) => ["about", "others", "skills", "writing", "visit-notice"].includes(key) || (!!home && key === "home") || others.some((o) => key === `others/${o.id}`) || data.writing.some((w) => !!w.id && !!w.sections && key === `writing/${w.id}`) || projects.some((p) => key === `project/${p.id}` || key === `project/${p.id}/details`);
  useEffect(() => {
    const sync = () => {
      let key = "";
      try { key = decodeURIComponent(window.location.hash.slice(1)); } catch {}
      setSelected(valid(key) ? key : first);
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => { window.removeEventListener("hashchange", sync); window.removeEventListener("popstate", sync); };
    // The selected content is immutable during a page visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first, projects]);
  const choose = (event: MouseEvent<HTMLAnchorElement>, key: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (selected !== key) window.history.pushState(null, "", `#${key}`);
    setSelected(key);
    main.current?.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  };
  const other = others.find((o) => selected === `others/${o.id}`);
  const post = data.writing.find((w) => w.id && w.sections && selected === `writing/${w.id}`);
  const project = projects.find((p) => selected === `project/${p.id}` || selected === `project/${p.id}/details`);
  const detail = selected.endsWith("/details");
  const menu: Record<string, string> = { home: "소개 첫 화면", about: "소개·이력", others: "그 외 경험", skills: "기술 스택", writing: "글과 기록", "visit-notice": "방문 기록 안내" };
  useVisitLog(root, menu[selected] || (project ? `${project.name}${detail ? " › 만든 과정" : ""}` : other ? `그 외 경험 › ${other.name}` : post ? `글과 기록 › ${post.title}` : selected));
  const current = (key: string) => selected === key || selected === `${key}/details` ? "page" as const : undefined;
  return <div className="project-browser" ref={root}>
    <aside className="browser-side">
      <div className="browser-identity"><div className="browser-id-row browser-name-row"><div className="browser-name"><h1><a href={`#${first}`} onClick={(e) => choose(e, first)}>{profile.name}</a></h1><p>{profile.role}</p></div><ThemeToggle /></div><p className="browser-fields">{profile.fields.join(" · ")}</p></div>
      <nav className="browser-choices" aria-label="프로젝트 선택">
        {home && <a href="#home" aria-current={current("home")} onClick={(e) => choose(e, "home")}><span className="browser-no num">00</span><b>{profile.name} 소개</b><em>한눈에 보기</em></a>}
        {projects.map((p, i) => <a key={p.id} href={`#project/${p.id}`} aria-current={current(`project/${p.id}`)} onClick={(e) => choose(e, `project/${p.id}`)}><span className="browser-no num">{String(i + 1).padStart(2, "0")}</span><b>{p.name}</b><em>{p.category}</em></a>)}
      </nav>
      <nav className="browser-resources" aria-label="소개와 기록"><a href="#about" aria-current={current("about")} onClick={(e) => choose(e, "about")}>소개·이력</a><a href="#others" aria-current={selected === "others" || selected.startsWith("others/") ? "page" : undefined} onClick={(e) => choose(e, "others")}>그 외 경험</a><a href="#skills" aria-current={current("skills")} onClick={(e) => choose(e, "skills")}>기술 스택</a><a href="#writing" aria-current={selected === "writing" || selected.startsWith("writing/") ? "page" : undefined} onClick={(e) => choose(e, "writing")}>글과 기록</a>{VISIT_LOG_URL && <a className="visit-notice-link" href="#visit-notice" aria-current={current("visit-notice")} onClick={(e) => choose(e, "visit-notice")}>방문 기록 안내</a>}</nav>
      <Links links={profile.links} />
      {data.site.example && <p className="template-note">샘플 포트폴리오<br />내용을 내 이야기로 바꿔 보세요.</p>}
    </aside>
    <main ref={main} id="main-content" className={`browser-main${detail ? " is-detail" : ""}`} tabIndex={-1}>
      <div key={project?.id || selected} className="scene" hidden={detail} aria-label={project?.name || "프로필"}>
        {home && selected === "home" ? <HomeScene home={home} profile={profile} start={start} onGo={choose} />
        : project ? <>
          <header className="stage-head"><p className="stage-kicker num"><b>{String(projects.indexOf(project) + 1).padStart(2, "0")}</b><span>{project.name}</span><span>{project.period}</span></p>
            <div className="stage-heading"><h2 className="stage-title"><Accent text={project.title} accent={project.accent} /></h2>
              <a className="stage-go" href={sitePath(`/projects/${project.id}/`)} onClick={(e) => choose(e, `project/${project.id}/details`)}>만든 과정 보기 <span aria-hidden="true">→</span></a>
            </div>
            <p className="stage-summary">{project.summary}</p><p className="stage-role"><span className="role-label">내가 맡은 역할</span>{project.role}</p>
          </header>
          <ProjectArt project={project} /><footer className="stage-foot"><ul className="tags">{project.stack.map((name) => <li key={name}>{name}</li>)}</ul><Links links={project.links} button /></footer>
        </> : other ? <section className="text-page other-detail"><a className="other-back" href="#others" onClick={(e) => choose(e, "others")}>← 그 외 경험</a><p className="eyebrow">{other.category} · {other.period}</p><h2>{other.name}</h2><p className="page-intro">{other.summary}</p>
          <div className="detail-meta"><ul className="tags">{other.stack.map((name) => <li key={name}>{name}</li>)}</ul>{other.links.length > 0 && <Links links={other.links} button />}</div>
          <ProjectSections project={{ id: `other-${other.id}`, sections: other.sections }} /></section>
        : selected === "others" ? <section className="text-page"><p className="eyebrow">OTHER WORK</p><h2>그 외 경험</h2><p className="page-intro">메인 프로젝트 외에 과정 실습에서 직접 해 본 것들입니다. 항목을 누르면 자세한 내용을 볼 수 있습니다.</p>{others.length ? <div className="other-list">{others.map((item) => <OtherCard key={item.id} item={item} onOpen={(e) => choose(e, `others/${item.id}`)} />)}</div> : <p className="empty-state">아직 등록한 경험이 없습니다.</p>}</section>
        : selected === "skills" ? <section className="text-page"><p className="eyebrow">TOOLS & PRACTICE</p><h2>기술 스택</h2><p className="page-intro">직접 사용한 기술과, 그 기술로 해 본 일입니다.</p>{home && <TechStack groups={home.tech} />}{data.skills.length ? <div className="skills-grid">{data.skills.map((skill) => <article key={skill.name}><h3>{skill.name}</h3><p>{skill.usage}</p></article>)}</div> : <p className="empty-state">아직 등록한 기술이 없습니다.</p>}</section>
        : post ? <section className="text-page other-detail"><a className="other-back" href="#writing" onClick={(e) => choose(e, "writing")}>← 글과 기록</a><p className="eyebrow">{[post.category, post.date].filter(Boolean).join(" · ")}</p><h2>{post.title}</h2><p className="page-intro">{post.summary}</p>
          {(post.tags?.length || post.links?.length || post.url) ? <div className="detail-meta">{post.tags && <ul className="tags">{post.tags.map((name) => <li key={name}>{name}</li>)}</ul>}<Links links={[...(post.links || []), ...(post.url ? [{ label: "블로그 원문", url: post.url }] : [])]} button /></div> : null}
          <ProjectSections project={{ id: `writing-${post.id}`, sections: post.sections || [] }} /></section>
        : selected === "writing" ? <section className="text-page"><p className="eyebrow">NOTES & REVIEWS</p><h2>글과 기록</h2><p className="page-intro">행사와 대회, 면접에서 보고 배운 것을 정리한 글입니다. 카드를 누르면 자세한 내용을 볼 수 있습니다.</p>{data.writing.length ? <div className="other-list">{data.writing.map((w) => <WritingCard key={w.id || w.url} post={w} onOpen={(e) => choose(e, `writing/${w.id}`)} />)}</div> : <p className="empty-state">아직 등록한 글이 없습니다.</p>}</section>
        : selected === "visit-notice" ? <VisitNotice email={profile.links.find((link) => link.url.startsWith("mailto:"))?.url.slice(7)} />
        : <section className="text-page"><p className="eyebrow">ABOUT ME</p><h2>{profile.name}</h2><p className="about-intro">{profile.intro}</p><Links links={profile.links} />
          {[{ name: "교육", rows: profile.education }, { name: "자격·수상", rows: profile.awards }, { name: "경험", rows: profile.experiences }].map((group) => group.rows.length > 0 && <section className="record-group" key={group.name}><h3>{group.name}</h3>{group.rows.map((row, i) => <article key={i}><span className="num">{row.period}</span><div><h4>{row.title}</h4><p>{row.description}</p>{(row.link || (row.links?.length ?? 0) > 0) && <Links links={[...(row.link ? [row.link] : []), ...(row.links ?? [])]} />}</div></article>)}</section>)}
        </section>}
      </div>
      {project && detail && <ProjectDetail key={project.id} project={project} projects={projects} index={projects.indexOf(project)} onNavigate={choose} metadata={<ProjectMetadata project={project} />} />}
      <noscript><div className="noscript-links"><p>프로젝트 상세 페이지</p>{projects.map((p) => <a key={p.id} href={sitePath(`/projects/${p.id}/`)}>{p.name} →</a>)}</div></noscript>
    </main>
  </div>;
}
