# 004: Improvise — agent-invented components

**Date:** 2026-11-27 · **Status:** in progress · **Branch:** `experiment/improvise`

## Question

When nothing in the catalogue fits, can the agent **invent** a component at
runtime from UI SDK behaviours, render it safely, and then operate it like
any other control?

## Plan

- A new `improvised` panel. The agent writes a small UI SDK primitive plus
  markup.
- The panel runs in a **sandboxed iframe**: opaque origin, a Content Security
  Policy with no network access, no access to household data or the parent
  page. It's styled with the same UI SDK tokens and clearly labelled
  "improvised".
- A relay over `postMessage` lets the agent `snapshot` / `act` inside the
  improvised panel.

## What would count as success

- The agent produces a working, accessible component in one or two tries for
  requests like "a chore spinner for the kids" or "a pocket-money tracker".
- The agent can operate the component it just made.
- Nothing inside the sandbox can reach household data or the network.

## Results

*To be written.*
