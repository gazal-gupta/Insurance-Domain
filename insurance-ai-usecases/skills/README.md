# Skills

Claude Code skills extracted from this repo's use cases, version-controlled here so they survive a machine
rebuild and can be shared.

| Skill | What it is |
|---|---|
| [`insurance-ai-workbench/`](insurance-ai-workbench/SKILL.md) | The reusable method for building an agentic insurance workbench, distilled from UC1 Claims/FNOL, UC2 Policy Q&A, UC3 Fraud and UC4 Underwriting — build order, the code-vs-LLM split, explainability patterns, and the bug catalogue. |

## Installing

Claude Code discovers skills from `~/.claude/skills/` (all projects) or `<project>/.claude/skills/`
(this project only). This folder is the **source of truth**; copy from here to activate:

```bash
cp -r skills/insurance-ai-workbench ~/.claude/skills/
```

## Keeping it in sync

These are a mirror, not a symlink. After editing a skill in `~/.claude/skills/`, copy it back here and commit —
otherwise the version that has the lessons in it is the one that isn't backed up.

When a new use case teaches something that generalises, update the skill rather than only the use case's own
docs. That is the whole point of it existing.
