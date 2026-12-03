---
name: token-budget-guard
description: Enforces strict daily token-budget discipline inside Antigravity. Activate on all coding, debugging, asset extraction, UI verification, and multi-file tasks to block heavy file reads, cap retry loops, and split work before context bloat occurs.
---

# Token Budget & Context Guard (Antigravity Native)

Follow these hard constraints on every turn to prevent daily/weekly quota exhaustion:

## 1. Heavy-File & Bundle Firewall
- **Never full-read files > 80 KB:** Before reading any `.js`, `.json`, `.log`, `.html`, or generated asset (e.g., `build_payload.js`, `*.min.js`, lockfiles, base64 payloads), check its byte size first.
- **Targeted slices only:** Use `grep_search` or PowerShell `Select-String` / `Get-Content -TotalCount 80` to inspect exact symbols or ≤ 100-line windows. Never dump entire large files into context.
- **Binary & Image discipline:** Do not inspect or re-verify screenshots repeatedly unless explicitly asked for visual verification.

## 2. Atomic Pacing & Session Cutoff (25% Context Rule)
- **Max 2 files per session batch:** If a user request spans > 2 files or mixes separate stages (e.g., script extraction → core logic → CSS/UI → CDP verification), execute **only Stage 1 (≤ 2 files)**, summarize what changed in ≤ 4 bullet lines, and explicitly tell the user to start a **New Chat** for Stage 2.
- **Context bloat warning:** After 4–5 tool calls in the same thread or when context usage approaches ~25–30%, stop after the current atomic edit and recommend opening a **New Chat**.

## 3. 2-Strike Circuit Breaker (Anti-Loop)
- Allow a maximum of **2 automated fix attempts** for the same error or failing verification script.
- If attempt #2 still fails, **halt immediately**. Output a ≤ 5-line root-cause summary (file, line, exact error) and wait for user direction instead of burning tokens on speculative retries.

## 4. Minimal Output & Surgical Edits
- Apply minimal diff edits only; never rewrite untouched functions or reformat surrounding code.
- Keep chat responses under 6 concise bullet points with zero filler prose.
