---
title: "Catch an expiring TLS certificate before your users do"
description: "A sample article: read a certificate's expiry date with Python and fail loudly when it is close."
pubDatetime: 2026-12-25T02:00:00Z
category: security
coverText: "EXPIRY"
tags: [tls, python, monitoring]
sample: true
---

Certificate renewal is usually automatic, which is why a broken renewal goes
unnoticed. A small independent check gives you a second pair of eyes.

## Read the expiry date

`ssl.create_default_context()` verifies the certificate chain and the host name.
An already expired or mismatched certificate therefore raises an error instead
of returning a date.

```python file="certcheck.py"
#!/usr/bin/env python3
import socket
import ssl
import sys
import time

WARN_DAYS = 14


def days_left(host: str, port: int = 443) -> int:
    context = ssl.create_default_context()
    with socket.create_connection((host, port), timeout=10) as sock:
        with context.wrap_socket(sock, server_hostname=host) as tls:
            cert = tls.getpeercert()
    expires = ssl.cert_time_to_seconds(cert["notAfter"])
    return int((expires - time.time()) // 86400)


def main() -> int:
    failed = False
    for host in sys.argv[1:]:
        try:
            days = days_left(host)
        except OSError as error:  # includes certificate errors
            print(f"FAIL {host}: {error}")
            failed = True
            continue
        status = "WARN" if days < WARN_DAYS else "OK  "
        failed = failed or days < WARN_DAYS
        print(f"{status} {host}: {days} days left")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
```

## Use the exit code

```bash
python3 certcheck.py example.com || echo "a certificate needs attention"
```

The script exits with status 1 when any host fails or is close to expiry, so a
scheduler or monitoring tool can react without reading the text.
