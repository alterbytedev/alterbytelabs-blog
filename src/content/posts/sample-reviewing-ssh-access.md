---
title: "Reviewing who can sign in over SSH"
description: "A sample post: a short checklist for finding SSH keys nobody remembers adding."
pubDatetime: 2026-12-23T09:00:00Z
category: security
coverText: "SSH KEYS"
tags: [ssh, access]
sample: true
---

List the keys each account accepts, then ask who owns every one of them.

```bash
ssh-keygen -lf ~/.ssh/authorized_keys
```

Remove the keys that have no owner, and keep a note of why each remaining one is there.
