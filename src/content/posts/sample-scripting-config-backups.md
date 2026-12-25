---
title: "Backing up device configs with a script"
description: "A sample post: keep a dated copy of every configuration and see what changed."
pubDatetime: 2026-12-22T09:00:00Z
category: automation
coverText: "BACKUPS"
tags: [backup, firewall]
sample: true
---

Start small: fetch one configuration, save it with the date, and compare it with yesterday's copy.

```bash
diff -u backups/yesterday.conf backups/today.conf
```

Once that works for one device, loop over the rest.
