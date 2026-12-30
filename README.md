# twoo

디자인 테마는 빛을 모티프로 한 Lumen입니다.

빛은 빛에 이끌려 빛나리<br>
Light, drawn to light, shall shine.

Node.js 24 환경에서 npm install 후 npm run dev 로 시작합니다.
npm run build 로 정적 사이트를 생성하고 npm run preview 로 확인합니다.
GitHub Settings → Pages → Source에서 GitHub Actions를 선택하면 main에 push할 때 배포됩니다.

src/posts/hello.ko.md 형식으로 파일을 만들고 아래 내용을 입력합니다.

```md
---
lang: ko
slug: hello
date: "2026-12-31"
topic: 컴퓨터 공학
title: 첫 글
summary: 글을 한 문장으로 소개합니다.
---

본문
```

번역본은 hello.en.md에 같은 slug와 lang: en을 사용합니다.
slug에는 영문 소문자, 숫자, 하이픈만 사용합니다.
이전 Jekyll 설정은 Git 커밋 14ac988에서 확인할 수 있습니다.
