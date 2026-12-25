---
title: "Scheduled jobs that leave a trail: systemd timers"
description: "A sample article: run a nightly backup script with a systemd timer and read its logs in one place."
pubDatetime: 2026-12-25T03:00:00Z
category: automation
coverText: "TIMERS"
tags: [linux, systemd, backup]
sample: true
---

Cron is fine until a job fails quietly. A systemd timer records the output and
exit status of every run in the journal.

## The job

The script archives a directory and keeps the newest seven copies.

```bash file="backup.sh"
#!/usr/bin/env bash
set -euo pipefail

source_dir=${1:?usage: backup.sh SOURCE_DIR DEST_DIR}
dest_dir=${2:?usage: backup.sh SOURCE_DIR DEST_DIR}

mkdir -p "$dest_dir"
tar -czf "$dest_dir/backup-$(date +%Y%m%d-%H%M%S).tar.gz" -C "$source_dir" .

# Names sort by date, so everything before the last seven is old.
find "$dest_dir" -name 'backup-*.tar.gz' | sort | head -n -7 | xargs -r -d '\n' rm --
```

## The service and the timer

The service says what to run. The timer says when.

```ini file="/etc/systemd/system/backup.service"
[Unit]
Description=Back up /etc

[Service]
Type=oneshot
ExecStart=/usr/local/bin/backup.sh /etc /var/backups/etc
UMask=0077
```

```ini file="/etc/systemd/system/backup.timer"
[Unit]
Description=Nightly backup

[Timer]
OnCalendar=*-*-* 02:30:00
Persistent=true

[Install]
WantedBy=timers.target
```

`Persistent=true` runs a missed job after the machine starts again. `UMask=0077`
keeps the archives readable by root only, which matters because `/etc` holds
secrets.

## Turn it on

```bash
sudo install -m 755 backup.sh /usr/local/bin/backup.sh
sudo systemctl daemon-reload
sudo systemctl enable --now backup.timer
sudo systemctl start backup.service   # run once now
journalctl -u backup.service
```

A backup on the same disk does not survive a dead disk. Copy the archives
somewhere else, and try restoring one.
