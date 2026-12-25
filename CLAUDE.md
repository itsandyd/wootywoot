@AGENTS.md

## Spec, Grilling, and Domain Modeling

Before a new feature, or any change to data, payments, login, email sending or a video format, run the grilling and domain-modeling skills with Andrew. Then write a short spec: the goal, what's included, what's not, decisions made, and how we'll know it's done. Don't write code until Andrew approves the spec. Skip this for small fixes, copy changes and work with an approved spec.

After building, check the result against the approved spec and list anything that doesn't match.

- Project skills (pinned to `mattpocock/skills@688f28b1fffc493a91d0d92f4a41ec1a8a853194`): `.claude/skills/grill-with-docs/SKILL.md`, `.claude/skills/grilling/SKILL.md`, `.claude/skills/domain-modeling/SKILL.md`. On harnesses without a `Skill` tool (such as Cursor), read `grilling/SKILL.md` and `domain-modeling/SKILL.md` directly.
- Shared domain vocabulary lives in `GLOSSARY.md` at the repo root.
- New feature specs go in `plans/YYYY-MM-DD-short-topic-spec.md`; send the date, repo, feature, and path to Andy Bot for Obsidian's `Specs index.md` (do not copy specs to Obsidian).
- Code decisions (ADRs) go in `docs/adr/`; decisions about the bots or the business stay in Obsidian.

