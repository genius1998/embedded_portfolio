# 콘텐츠 수정 안내

대부분의 내용은 `content/portfolio.json` 하나에서 수정한다. 에이전트에게 답을 정리해 이 파일을 바꿔 달라고 하면 된다. 없는 경력이나 성과는 추가하지 않는다.

색은 별도 `content/theme.json`에서 자유롭게 고른다. 밝은/어두운 화면의 배경·글자·강조색과 그림 팔레트를 조정할 수 있으며, [색 변경 안내](THEME_GUIDE.md)를 따른다.

## JSON 기본

- 글은 쌍따옴표 `" "`로 감싼다. 항목 사이는 쉼표, 마지막 항목 뒤에는 쉼표를 붙이지 않는다.
- 목록은 `[ ]`, 항목 묶음은 `{ }`다. 항목이 없으면 `[]`로 둔다.
- 글 안의 줄바꿈은 `\n`으로 적는다. 본문은 일반 글이며 HTML이나 Markdown으로 처리하지 않는다.
- `npm run check-content`로 잘못된 필드·주소·이미지 경로를 확인할 수 있다. 오류에 표시된 필드 이름을 에이전트에게 그대로 알려 주면 된다.

## 사이트와 소개

| 필드 | 용도 |
|---|---|
| `site.title` | 브라우저 탭 제목의 포트폴리오 부분 |
| `site.description` | 검색 결과 등에 쓰는 사이트 설명 |
| `site.example` | 샘플이면 `true`, 실제 내용으로 교체하면 `false` |
| `profile.name` | 공개할 이름 또는 별명 |
| `profile.role` | 희망 직무·관심 분야. 실제와 맞게 작성 |
| `profile.intro` | 소개 화면의 짧은 자기소개 |
| `profile.fields` | 이름 아래 관심 분야 목록 |
| `profile.links` | 공개할 연락처와 링크 |
| `profile.experiences` | 확인된 경험 목록. 없으면 `[]` |
| `profile.education` | 공개할 교육 목록. 없으면 `[]` |
| `profile.awards` | 자격·수상 목록(`title`, `period`, `description`, 선택 `link`: `{ "label", "url" }`로 증빙 PDF 연결, 선택 `links`: 추가 링크 배열). 없으면 `[]` |

링크 항목의 예:

```json
{ "label": "GitHub", "url": "https://github.com/YOUR-USERNAME" }
```

```json
{ "label": "Email", "url": "mailto:hello@example.com" }
```

예시 계정과 이메일을 그대로 넣지 않는다. 공개할 주소가 없으면 목록을 비워 둔다. 링크는 `https://` 또는 `mailto:`만 허용한다. 자격 증명과 임시 접근 토큰을 URL에 넣지 않는다.

경험·교육 한 항목의 형식:

```json
{ "title": "실제 경험 또는 교육 이름", "period": "실제 참여 기간", "description": "직접 한 일이나 교육 내용" }
```

## 첫 화면 소개 (`home`, 선택)

`home`이 있으면 사이트 첫 화면(`#home`)이 자기소개가 되고, 왼쪽 목록 맨 위에 `00 · 이름 소개`가 생긴다. 없으면 첫 프로젝트가 첫 화면이다.

- `kicker`, `title`(줄바꿈 `\n`), `accent`(제목 안에서 색을 칠할 글자, 없으면 빈 문자열), `summary`, `facts`(짧은 이력 배지)
- `layers`: 위(눈에 보이는 동작)에서 아래(칩 안쪽) 순서의 층. `{ "level", "name", "plain", "proof", "target" }`. `target`은 `project/<id>`, `project/<id>/details`, `others/<id>` 같은 화면 주소다.
- `hwsw`: 첫 화면의 하드웨어·소프트웨어 패널. `{ "hardware": [{ "group", "items": [] }], "bridge": [], "software": [{ "group", "items": [] }] }`. `bridge`는 둘을 잇는 신호 이름이다. 실제로 써 본 것만 적는다.
- `tech`: "기술 스택" 화면의 기술 배지 표. `{ "group", "items": [{ "label", "color", "logo", "logoColor" }] }`. `color`는 # 없는 여섯 자리 색, `logo`는 Simple Icons 이름(없으면 빈 문자열), `logoColor`는 `white` 또는 `black`. 배지 그림은 shields.io에서 불러온다. 실제로 써 본 기술만 적는다.
- `habits`: 일하는 방식 3개. `{ "title", "body", "target" }`. 실제 프로젝트의 문제 해결 사례로만 쓴다.


`projects`에 항목을 추가하거나 삭제한다. 하나의 제품의 앱·서버·분석 등을 별개 프로젝트로 부풀리지 않는다. 해당 프로젝트의 `sections`에 나누어 적는다.

| 필드 | 용도와 규칙 |
|---|---|
| `id` | 상세 주소에 쓰는 고유 이름. 영문 소문자로 시작하고 소문자·숫자·하이픈만 사용. 다른 프로젝트와 중복 금지 |
| `name` | 왼쪽 목록과 상세 페이지의 프로젝트 이름 |
| `category` | 팀·개인·수업 등 실제 작업 성격 |
| `period` | 실제 진행 기간. 정확한 기간을 모르면 정직하게 표시하거나 확인 후 기재 |
| `role` | 본인이 직접 맡은 역할 |
| `title` | 큰 제목. 해결한 문제나 만든 기능을 간결하게 표현. 줄바꿈은 `\n` |
| `accent` | 제목에서 강조할 실제 단어. 강조가 없으면 `""` |
| `summary` | 누구의 어떤 문제를 어떻게 풀었는지 한두 문장 |
| `stack` | 직접 사용한 기술 이름의 목록 |
| `links` | 공개 저장소·시연·문서 링크. 없으면 `[]` |
| `image` | 이미지가 없으면 `""`. 있으면 `/images/my-project.png` 형식 |
| `imageAlt` | 이미지 설명. 이미지가 있으면 필수 |
| `video`, `videoAlt` | 선택. 상세 설명 맨 위, 요약 글 바로 아래에 크게 보여 줄 결과 영상(움직이는 `.webp`·`.gif`)과 설명. `video`가 있으면 `videoAlt` 필수 |
| `art` | `orbit`, `layers`, `flow`, `nand`, `signal`, `quantization`, `none` 중 하나. `signal`은 시그널 → 메인 루프 → 스레드, 워치독 재시작 흐름 그래픽. `nand`는 LBA 0~99 10×10 칸에 쓰기·읽기 비교·PASS 순서를 보여 주는 그래픽 |
| `artLabels` | 장식 주변의 짧은 라벨 3개. 근거 없는 성능 수치를 넣지 않음. `art`가 `nand`이면 라벨 없이 `[]`도 가능 |
| `sections` | 만든 과정. `{ "title": "제목", "body": "내용" }`의 목록. 섹션 본문 아래에 그림을 붙이려면 `"image": "/images/파일명.png"`와 `"imageAlt": "그림 설명"`을 함께 넣는다(선택). 한 섹션 아래 하위 항목을 두려면 `"subsections": [{ "title", "body", "image"?, "imageAlt"? }]`를 넣는다. 프로젝트의 섹션·하위 항목에는 본문 아래에 짧은 코드를 보여 주는 `"code"`(줄바꿈은 `\n`)도 넣을 수 있다. 목차에는 상위 섹션만 표시된다(선택) |

이미지를 쓰려면 파일을 `public/images/` 안에 넣고 `/images/파일명.png`로 참조한다. 파일 이름은 영문·숫자·하이픈·밑줄을 사용한다. 하위 폴더도 허용한다. png, jpg, jpeg, webp, gif, svg를 지원한다. 섹션·하위 항목의 `image`에는 시연 영상(mp4, webm)도 넣을 수 있다. 영상은 소리 없이 짧게(수 MB 이하) 줄여 넣고, 카드 썸네일과 프로젝트 대표 `image`는 이미지만 쓴다. 이미지가 있으면 추상 그림 대신 표시한다. 외부 파일은 공개 권한과 출처를 확인한다.

## 그 외 경험

`others`는 메인 프로젝트가 아닌 실습·작은 작업 목록입니다. 왼쪽 메뉴의 "그 외 경험"에 카드로 나열되고, 카드를 누르면 `#others/<id>` 상세 화면이 열립니다. 비워 두면 "아직 등록한 경험이 없습니다."가 표시됩니다.

| 필드 | 설명 |
|---|---|
| `id` | 영문 소문자·숫자·하이픈. 주소에 쓰임 |
| `name`, `category`, `period`, `summary` | 카드와 상세 화면 제목·분류·기간·한 줄 소개 |
| `stack`, `links` | 사용한 도구, 공개 링크(없으면 `[]`) |
| `image`, `imageAlt` | 카드 썸네일(`/images/...`). 없으면 빈 칸 |
| `sections` | 프로젝트와 같은 형식(`title`, `body`, 선택 `image`, `imageAlt`, `subsections`) |

새 항목은 배열에 객체를 하나 더 넣으면 됩니다.

## 기술과 글

`skills`에는 숙련도 퍼센트 대신 구체적인 쓰임을 적는다. 예시 형식:

```json
{ "name": "기술 이름", "usage": "이 기술을 실제로 어느 기능에 어떻게 사용했는지" }
```

`writing`은 글 카드 목록이다. 카드에는 분류·기간(`category`, `date`), 제목, 요약, 대표 이미지, 태그가 보인다. 가장 간단한 형식은 외부 글로 바로 가는 링크 카드다.

```json
{ "title": "글 제목", "summary": "어떤 문제와 해결 과정을 다룬 글인지", "url": "https://example.com/my-post" }
```

카드를 눌러 사이트 안에서 본문을 보여 주려면 `id`와 `sections`를 넣는다(그 외 경험과 같은 형식). `url`이 있으면 상세 화면에 "블로그 원문" 버튼이 붙는다.

```json
{
  "id": "my-post", "title": "글 제목", "category": "참관기", "date": "2026.06.19",
  "summary": "카드와 상세 화면 첫머리에 보일 요약",
  "image": "/images/writing/my-post/thumb.webp", "imageAlt": "이미지 설명",
  "tags": ["태그"], "url": "https://example.com/my-post", "links": [],
  "sections": [{ "title": "소제목", "body": "본문", "image": "/images/...", "imageAlt": "...", "subsections": [] }]
}
```

등록한 기술이나 글이 없으면 `[]`로 둔다. 사이트는 빈 목록도 처리한다.

## 경로를 붙여 로컬 검증하기

GitHub Pages는 보통 `/저장소이름/` 아래에 열린다. 워크플로가 이 경로를 자동으로 잡는다. 로컬에서도 같은 경로를 확인하려면 다음처럼 한다.

PowerShell:

```powershell
$env:PAGES_BASE_PATH = '/my-portfolio'
npm run build
npm run check-types
npm run preview
```

macOS / Linux:

```sh
PAGES_BASE_PATH=/my-portfolio npm run build
npm run check-types
PAGES_BASE_PATH=/my-portfolio npm run preview
```

`http://127.0.0.1:4173/my-portfolio/`에서 확인한다. PowerShell에서 루트 주소 빌드로 돌아가려면 `Remove-Item Env:PAGES_BASE_PATH`를 실행한다. 새 환경 변수 값으로 경로를 바꾸었다면 다시 빌드한다.

내용 변경 뒤 기본 검증은 `npm test`, `npm run build`, `npm run check-types`다. 프레임워크 동작을 바꾸는 에이전트는 설치된 `node_modules/next/dist/docs/`의 관련 문서를 먼저 읽는다.

`quantization`은 같은 예시 지형의 계단면과 연속면을 비교하는 입체 견본입니다. 선지·선택 고리·선지 순환은 포함하지 않으며, 상세 목차에는 연속 곡선과 계단선을 겹친 2D 심볼을 표시합니다. 실제 모델의 측정값이나 작성자의 성과를 뜻하지 않습니다.

장면이나 테마 색을 바꾼 뒤 `node scripts/render-quantization-still.mjs`를 실행하면 같은 형상의 밝은·어두운 정지 도식(`public/examples/quantization/still.svg`)을 다시 만듭니다. WebGL을 사용할 수 없거나 입체 렌더러를 불러오지 못한 환경에서 이 그림을 표시합니다.
