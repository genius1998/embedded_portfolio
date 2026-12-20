const object = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
export function isPublicUrl(value, email = true) {
  if (typeof value !== "string" || /[\s\u0000-\u001f]/.test(value)) return false;
  try {
    const url = new URL(value);
    if (url.protocol === "https:") return !!url.hostname && !url.username && !url.password;
    return email && url.protocol === "mailto:" && /^[^@/?#]+@[^@/?#]+\.[^@/?#]+$/.test(url.pathname) && !url.search && !url.hash;
  } catch { return false; }
}
export function isLocalImage(value) {
  return typeof value === "string" && /^\/images\/[a-zA-Z0-9/_-]+\.(png|jpe?g|webp|gif|svg)$/i.test(value) && !value.includes("//");
}
export function isLocalMedia(value) {
  return isLocalImage(value) || (typeof value === "string" && /^\/images\/[a-zA-Z0-9/_-]+\.(mp4|webm)$/i.test(value) && !value.includes("//"));
}
export function validatePortfolio(data) {
  const errors = [];
  const fail = (key, message) => errors.push(`${key}: ${message}`);
  const obj = (value, key, fields) => {
    if (!object(value)) { fail(key, "객체 형식이어야 합니다."); return false; }
    for (const field of fields) if (!(field in value)) fail(`${key}.${field}`, "필수 항목입니다.");
    for (const field of Object.keys(value)) if (!fields.includes(field)) fail(`${key}.${field}`, "지원하지 않는 항목입니다. 오타 또는 문서를 확인하세요.");
    return true;
  };
  const str = (value, key, empty = false) => { if (typeof value !== "string" || (!empty && !value.trim())) fail(key, empty ? "문자열이어야 합니다." : "비어 있지 않은 문자열이어야 합니다."); };
  const list = (value, key, check) => { if (!Array.isArray(value)) { fail(key, "배열 [ ] 형식이어야 합니다."); return; } value.forEach((item, i) => check(item, `${key}[${i}]`)); };
  const links = (value, key) => list(value, key, (link, at) => {
    if (!obj(link, at, ["label", "url"])) return;
    str(link.label, `${at}.label`);
    if (!isPublicUrl(link.url)) fail(`${at}.url`, "https:// 주소 또는 mailto:이메일을 입력하세요.");
  });
  const records = (value, key) => list(value, key, (entry, at) => {
    if (!object(entry)) { fail(at, "객체 형식이어야 합니다."); return; }
    const { link, links: extra, ...rest } = entry;
    if (!obj(rest, at, ["title", "period", "description"])) return;
    if ("links" in entry) links(extra, `${at}.links`);
    if ("link" in entry && obj(link, `${at}.link`, ["label", "url"])) {
      str(link.label, `${at}.link.label`);
      if (!isPublicUrl(link.url, false)) fail(`${at}.link.url`, "https:// 주소를 입력하세요.");
    }
    str(entry.title, `${at}.title`); str(entry.period, `${at}.period`); str(entry.description, `${at}.description`, true);
  });
  if (!obj(data, "portfolio", ["site", "profile", "projects", "others", "skills", "writing"].concat("home" in (data || {}) ? ["home"] : []))) return errors;
  if (obj(data.site, "site", ["title", "description", "example"])) {
    str(data.site.title, "site.title"); str(data.site.description, "site.description");
    if (typeof data.site.example !== "boolean") fail("site.example", "true 또는 false여야 합니다.");
  }
  if (obj(data.profile, "profile", ["name", "role", "intro", "fields", "links", "experiences", "education", "awards"])) {
    for (const key of ["name", "role", "intro"]) str(data.profile[key], `profile.${key}`);
    list(data.profile.fields, "profile.fields", (item, at) => str(item, at));
    links(data.profile.links, "profile.links");
    records(data.profile.experiences, "profile.experiences"); records(data.profile.education, "profile.education"); records(data.profile.awards, "profile.awards");
  }
  if ("home" in data && obj(data.home, "home", ["kicker", "title", "accent", "summary", "facts", "layers", "hwsw", "tech", "habits"].concat(Object.keys(data.home || {}).filter((f) => ["photo", "photoAlt"].includes(f))))) {
    if ("photo" in data.home && !isLocalImage(data.home.photo)) fail("home.photo", "/images/로 시작하는 이미지 경로를 입력하세요.");
    if ("photo" in data.home) str(data.home.photoAlt, "home.photoAlt");
    for (const key of ["kicker", "title", "summary"]) str(data.home[key], `home.${key}`);
    str(data.home.accent, "home.accent", true);
    list(data.home.facts, "home.facts", (item, at) => str(item, at));
    list(data.home.layers, "home.layers", (layer, at) => { if (obj(layer, at, ["level", "name", "plain", "proof", "target"])) for (const key of ["level", "name", "plain", "proof", "target"]) str(layer[key], `${at}.${key}`); });
    if (obj(data.home.hwsw, "home.hwsw", ["hardware", "bridge", "software"])) {
      list(data.home.hwsw.bridge, "home.hwsw.bridge", (item, at) => str(item, at));
      for (const side of ["hardware", "software"]) list(data.home.hwsw[side], `home.hwsw.${side}`, (group, at) => {
        if (!obj(group, at, ["group", "items"])) return;
        str(group.group, `${at}.group`); list(group.items, `${at}.items`, (item, itemAt) => str(item, itemAt));
      });
    }
    list(data.home.tech, "home.tech", (group, at) => {
      if (!obj(group, at, ["group", "items"])) return;
      str(group.group, `${at}.group`);
      list(group.items, `${at}.items`, (item, itemAt) => {
        if (!obj(item, itemAt, ["label", "color", "logo", "logoColor"])) return;
        str(item.label, `${itemAt}.label`); str(item.logo, `${itemAt}.logo`, true);
        if (!/^[0-9A-Fa-f]{6}$/.test(item.color)) fail(`${itemAt}.color`, "#을 뺀 여섯 자리 색상이어야 합니다.");
        if (!["white", "black"].includes(item.logoColor)) fail(`${itemAt}.logoColor`, "white 또는 black이어야 합니다.");
      });
    });
    list(data.home.habits, "home.habits", (habit, at) => { if (obj(habit, at, ["title", "body", "target"])) for (const key of ["title", "body", "target"]) str(habit[key], `${at}.${key}`); });
  }
  const ids = new Set();
  list(data.projects, "projects", (p, at) => {
    if (!obj(p, at, ["id", "name", "category", "period", "role", "title", "accent", "summary", "stack", "links", "image", "imageAlt", "art", "artLabels", "sections"].concat(Object.keys(p || {}).filter((f) => ["video", "videoAlt"].includes(f))))) return;
    for (const key of ["id", "name", "category", "period", "role", "title", "summary"]) str(p[key], `${at}.${key}`);
    for (const key of ["accent", "image", "imageAlt"]) str(p[key], `${at}.${key}`, true);
    if (typeof p.id !== "string" || !/^[a-z][a-z0-9-]*$/.test(p.id)) fail(`${at}.id`, "영문 소문자로 시작하고 영문 소문자·숫자·하이픈만 사용하세요.");
    if (ids.has(p.id)) fail(`${at}.id`, "다른 프로젝트와 id가 겹칩니다.");
    ids.add(p.id);
    if (p.accent && typeof p.title === "string" && !p.title.includes(p.accent)) fail(`${at}.accent`, "title에 실제로 들어 있는 단어를 쓰거나 비워 두세요.");
    if (!["orbit", "layers", "flow", "nand", "signal", "quantization", "none"].includes(p.art)) fail(`${at}.art`, "orbit, layers, flow, nand, signal, quantization, none 중 선택하세요.");
    list(p.artLabels, `${at}.artLabels`, (item, key) => str(item, key));
    if (Array.isArray(p.artLabels) && p.artLabels.length !== 3 && !(p.art === "nand" && p.artLabels.length === 0)) fail(`${at}.artLabels`, "라벨을 정확히 3개 입력하세요.");
    if (p.image && !isLocalImage(p.image)) fail(`${at}.image`, "/images/example.png처럼 public/images 안의 파일 경로를 쓰세요.");
    if (p.image && (typeof p.imageAlt !== "string" || !p.imageAlt.trim())) fail(`${at}.imageAlt`, "이미지 내용을 설명해 주세요.");
    if ("video" in p && (typeof p.video !== "string" || !isLocalImage(p.video))) fail(`${at}.video`, "/images/example.webp처럼 public/images 안의 파일 경로를 쓰세요.");
    if (p.video && (typeof p.videoAlt !== "string" || !p.videoAlt.trim())) fail(`${at}.videoAlt`, "영상 내용을 설명해 주세요.");
    list(p.stack, `${at}.stack`, (item, key) => str(item, key)); links(p.links, `${at}.links`);
    const sectionCheck = (allowed) => (section, key) => {
      if (!object(section)) { fail(key, "객체 형식이어야 합니다."); return; }
      for (const field of ["title", "body"]) if (!(field in section)) fail(`${key}.${field}`, "필수 항목입니다.");
      for (const field of Object.keys(section)) if (!allowed.includes(field)) fail(`${key}.${field}`, "지원하지 않는 항목입니다. 오타 또는 문서를 확인하세요.");
      if ("subsections" in section) list(section.subsections, `${key}.subsections`, sectionCheck(["title", "body", "code", "image", "imageAlt"]));
      str(section.title, `${key}.title`); str(section.body, `${key}.body`);
      if ("code" in section) str(section.code, `${key}.code`);
      if ("image" in section && !isLocalMedia(section.image)) fail(`${key}.image`, "/images/example.png처럼 public/images 안의 파일 경로를 쓰세요.");
      if (section.image && (typeof section.imageAlt !== "string" || !section.imageAlt.trim())) fail(`${key}.imageAlt`, "이미지 내용을 설명해 주세요.");
    };
    list(p.sections, `${at}.sections`, sectionCheck(["title", "body", "code", "image", "imageAlt", "subsections"]));
  });
  const otherIds = new Set();
  list(data.others, "others", (o, at) => {
    if (!obj(o, at, ["id", "name", "category", "period", "summary", "stack", "links", "image", "imageAlt", "sections"])) return;
    for (const key of ["id", "name", "category", "period", "summary"]) str(o[key], `${at}.${key}`);
    for (const key of ["image", "imageAlt"]) str(o[key], `${at}.${key}`, true);
    if (typeof o.id !== "string" || !/^[a-z][a-z0-9-]*$/.test(o.id)) fail(`${at}.id`, "영문 소문자로 시작하고 영문 소문자·숫자·하이픈만 사용하세요.");
    if (otherIds.has(o.id)) fail(`${at}.id`, "다른 경험과 id가 겹칩니다.");
    otherIds.add(o.id);
    if (o.image && !isLocalImage(o.image)) fail(`${at}.image`, "/images/example.png처럼 public/images 안의 파일 경로를 쓰세요.");
    if (o.image && (typeof o.imageAlt !== "string" || !o.imageAlt.trim())) fail(`${at}.imageAlt`, "이미지 내용을 설명해 주세요.");
    list(o.stack, `${at}.stack`, (item, key) => str(item, key)); links(o.links, `${at}.links`);
    list(o.sections, `${at}.sections`, (section, key) => {
      if (!obj(section, key, ["title", "body"].concat(Object.keys(section || {}).filter((f) => ["image", "imageAlt", "subsections"].includes(f))))) return;
      str(section.title, `${key}.title`); str(section.body, `${key}.body`);
      for (const item of [section, ...(Array.isArray(section.subsections) ? section.subsections : [])]) {
        if ("image" in item && !isLocalMedia(item.image)) fail(`${key}.image`, "/images/example.png처럼 public/images 안의 파일 경로를 쓰세요.");
        if (item.image && (typeof item.imageAlt !== "string" || !item.imageAlt.trim())) fail(`${key}.imageAlt`, "이미지 내용을 설명해 주세요.");
      }
    });
  });
  list(data.skills, "skills", (skill, at) => {
    if (!obj(skill, at, ["name", "usage"])) return;
    str(skill.name, `${at}.name`); str(skill.usage, `${at}.usage`);
  });
  const postIds = new Set();
  list(data.writing, "writing", (post, at) => {
    const optional = ["url", "id", "category", "date", "image", "imageAlt", "tags", "links", "sections"];
    if (!obj(post, at, ["title", "summary"].concat(Object.keys(post || {}).filter((f) => optional.includes(f))))) return;
    str(post.title, `${at}.title`); str(post.summary, `${at}.summary`);
    for (const key of ["category", "date", "imageAlt"]) if (key in post) str(post[key], `${at}.${key}`);
    if ("url" in post && !isPublicUrl(post.url, false)) fail(`${at}.url`, "https://로 시작하는 글 주소를 입력하세요.");
    if (!("sections" in post) && !("url" in post)) fail(`${at}.url`, "글 주소(url) 또는 본문(sections) 중 하나는 있어야 합니다.");
    if ("sections" in post || "id" in post) {
      if (typeof post.id !== "string" || !/^[a-z][a-z0-9-]*$/.test(post.id)) fail(`${at}.id`, "본문이 있는 글은 영문 소문자로 시작하는 id가 필요합니다(영문 소문자·숫자·하이픈).");
      else if (postIds.has(post.id)) fail(`${at}.id`, "다른 글과 id가 겹칩니다.");
      postIds.add(post.id);
    }
    if ("image" in post && !isLocalImage(post.image)) fail(`${at}.image`, "/images/example.png처럼 public/images 안의 파일 경로를 쓰세요.");
    if (post.image && (typeof post.imageAlt !== "string" || !post.imageAlt.trim())) fail(`${at}.imageAlt`, "이미지 내용을 설명해 주세요.");
    if ("tags" in post) list(post.tags, `${at}.tags`, (item, key) => str(item, key));
    if ("links" in post) links(post.links, `${at}.links`);
    if ("sections" in post) list(post.sections, `${at}.sections`, (section, key) => {
      if (!obj(section, key, ["title", "body"].concat(Object.keys(section || {}).filter((f) => ["image", "imageAlt", "subsections"].includes(f))))) return;
      str(section.title, `${key}.title`); str(section.body, `${key}.body`);
      if ("subsections" in section) list(section.subsections, `${key}.subsections`, (sub, k2) => {
        if (!obj(sub, k2, ["title", "body"].concat(Object.keys(sub || {}).filter((f) => ["image", "imageAlt"].includes(f))))) return;
        str(sub.title, `${k2}.title`); str(sub.body, `${k2}.body`);
      });
      for (const item of [section, ...(Array.isArray(section.subsections) ? section.subsections : [])]) {
        if ("image" in item && !isLocalMedia(item.image)) fail(`${key}.image`, "/images/example.png처럼 public/images 안의 파일 경로를 쓰세요.");
        if (item.image && (typeof item.imageAlt !== "string" || !item.imageAlt.trim())) fail(`${key}.imageAlt`, "이미지 내용을 설명해 주세요.");
      }
    });
  });
  return errors;
}
