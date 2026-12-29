---
title: "How to write code in the modern era"
description: "AI makes iteration much faster, but the hard parts are still there. What I learned building a business app with it."
pubDatetime: 2026-12-29T01:00:00Z
category: web development
coverText: "GUARD RAILS"
tags: [ai, coding, testing, architecture]
draft: false
---

Ten years ago I wrote every line by hand. Today I iterate much faster, but the hard
parts have not gone anywhere. I still have to understand the problem, design the
architecture, find the cause of bugs and keep the code clean.

The new risk is that mistakes can pile up as fast as AI writes.

I learned this while building a SaaS starter template with Next.js: login, roles and
permissions, multi-tenant, forms, data lists, activity logs, background jobs and a
Python service. The git history runs from March to December 2026, with long gaps. It
has 223 commits without merges, 166 of them since 19 December, and 37 of them start
with "fix".

## This is not vibe coding

|               | Vibe coding                   | Building with AI                                 |
| ------------- | ----------------------------- | ------------------------------------------------ |
| What you give | "Build me X"                  | Goal, limits, who can do what, what not to build |
| Done means    | It looks like it works        | Tests, checks, and you tried it                  |
| Architecture  | Whatever AI picks             | You decide, write it down and test it            |
| A bug         | Prompt again until it is gone | Find the cause, fix it, add a test               |

AI can write the code. Deciding what is correct is still my job.

## The frustrating part and the fun part

The most frustrating moments were when AI went wild. It hallucinates, and it can
break a function that already works if we are not careful.

The most exciting part came after we found the best practices, rules and tests.

## You still need the basic concepts

Each of these was a real bug or finding in this project. All of them are fixed.

| Concept              | What happened                                       | Lesson                                         |
| -------------------- | --------------------------------------------------- | ---------------------------------------------- |
| Server authorization | A manager could get or change admin access          | A hidden button is not access control          |
| Rules only in the UI | Sign-up was off, but the auth API still allowed it  | Every entry point must refuse by itself        |
| Secrets              | The app accepted a public example secret            | Refuse to start with example values            |
| Browser cache        | Old workspace data showed after switching workspace | Know where data is cached                      |
| Deploy config        | Email links pointed to localhost, cookie not secure | Working on a laptop is not working on a server |
| Concurrency          | Two admins changed the same thing at once           | Think about two users, not one                 |
| Scale                | A page had problems after 10,000 rows               | A little sample data hides problems            |

Learn at least these: request and response, server and client, database relations,
indexes and migrations, authentication and authorization, sessions and cookies,
environment variables, cache, background jobs, deploy and rollback.

## Prepare before the first prompt

- One entry file for AI rules. Mine is `AGENTS.md`. It is short and says which file to read for which task.
- Separate rule files per topic, such as backend, forms, design and release.
- A clear structure: thin pages, logic in services, components only display.
- A good screen or file that AI can copy. It stays much more consistent this way.
- One command to run everything and one command to check it.
- A generator for repeated work, such as a list with add, edit and delete.

Early in the history, I have many commits that only change rule files, again and
again, in several files for different tools. Keep one fact in one place and let every
AI tool read the same source.

## Write the spec first

My spec template asks:

- What is the problem, and what does success look like?
- What will we not build?
- Who can see and change the data, and who owns it?
- What shows when the data is empty or something fails?
- How do we test that it is done?
- Which existing screen should it copy?

Then AI stops and waits for my approval. After that, the work is split into small
tasks of at most 5 files, and the app must still run after each one. Each task gets a
new session. A new session does not remember the old chat, so decisions are written
down and prompts name the files and functions.

## Guard rails in four layers

A written rule can be forgotten. A rule that a machine checks cannot be forgotten so
easily.

1. **Written rules.** Validate input, check access on the server, no `any`.
2. **Workflows (skills).** Fixed steps to build a feature, fix a bug, review a change and audit security.
3. **Hooks.** Scripts that run while AI works. They lint changed files, check types, and block edits to `.env` or pushed migrations, database resets and long test runs.
4. **Tests and CI.** The build fails when a rule is broken.

Inside the code, I put the check in the function that makes the change. A wrapper is
something every caller has to remember.

Hooks only catch common mistakes. They do not guarantee security, so human review is
still needed.

## Write tests that can fail

For every feature, test three things: access is denied, the data belongs to someone
else, and the input is wrong. For a bug, reproduce it, read the real error, make the
smallest fix and add a test that failed before.

Tests can also keep the project clean. Mine fail on a list query without a limit, a
file over 350 lines, a disabled lint rule or a broken link in the docs.

For speed, do not only measure seconds. Count the queries, and see how the time grows
with 8 times more data.

A green test does not mean the screen is good. Open it, and try it with a keyboard, a
phone and a screen reader.

Running every test after every small change wastes time. Now I run only the changed
and affected tests locally, the full set runs in CI, and slow tests run only when I
ask.

## Rules for working with AI

- Make the smallest change, one thing at a time.
- Use what exists before adding something new. Ask before adding a dependency.
- If it fails twice, stop. Undo what did not help, write notes and start a new session.
- No cheating to pass: no skipped tests, raised limits, disabled rules or hidden errors.
- Ask for an honest report: what ran, what failed and what was skipped.
- Commit and push only with my permission, and write real commit messages. One of mine is just "ok". It helps nobody.
- Do security audits and reviews as separate work, in a new session.

## Start your next project with this

- [ ] Write the goal, users, roles and non-goals.
- [ ] Decide the architecture, the data model and who owns each row.
- [ ] Set up the rule files, the run command and the check command.
- [ ] Add lint, strict types, tests and CI from the first commit.
- [ ] Add hooks for things that must never happen.
- [ ] Build one clean example feature to copy.
- [ ] Turn every bug into a test or a rule.
- [ ] Check access, large data, phone and a real deploy before saying it is done.

Guard rails are not there to limit AI. They let me trust it with more of the work.
