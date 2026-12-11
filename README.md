# hstack

Agent skills for showing a UI change to reviewers: prove it in the browser, then present the before and after side by side.

Each skill is a plain [Agent Skill](https://agentskills.io) folder (`skills/<name>/SKILL.md`), so it works in Claude Code, Codex, Cursor, OpenCode and other agents that read skills.

## Install

```bash
npx skills add thuhoangle/hstack
```

Pick the skills you want, then pick your agents. To install by hand, copy a folder from `skills/` into your agent's skills directory (`~/.claude/skills/` for Claude Code).

## Skills

| Skill | What it does | Needs |
| ----- | ------------ | ----- |
| [`pr-web-verify`](skills/pr-web-verify/SKILL.md) | Decides whether a web PR can be proven in a browser, captures before/after screenshots or videos with playwright-cli, fills the PR's Screenshots / Videos table, and leaves a recipe when setup was needed. | `gh` 2.103+, Node (for `npx @playwright/cli`), ffmpeg |
| [`showcase`](skills/showcase/SKILL.md) | Turns before/after clips or screenshots into one showcase: two phone frames or two browser windows side by side with Before/After pills and a caption. Motion becomes a 60 fps video with a half-speed replay; a static change becomes a PNG. | ffmpeg, Python 3 with Pillow, macOS (SF fonts; `xcrun simctl` for iOS simulator recording) |

The two work together: `pr-web-verify` captures the evidence, `showcase` presents it. Each also works alone.

### Project profile for pr-web-verify

`pr-web-verify` reads the facts about your repo (apps, ports, start commands, component gallery, sign-in, locale cookie) from `.claude/web-verify.md` in that repo. Without one, the skill drafts it from your `package.json` and router and asks you to check it. Start from [the template](skills/pr-web-verify/assets/project-profile.md.template) or [the example](skills/pr-web-verify/assets/example-profile.md).

## License

MIT
