---
title: "Is the port really open? Checking TCP services with Python"
description: "A sample article: a small script that tells apart an open port, a refused connection and a silent drop."
pubDatetime: 2026-12-25T01:00:00Z
category: networking
coverText: "OPEN PORT"
tags: [tcp, python, troubleshooting]
sample: true
---

A successful ping says the host answers. It says nothing about the service you
want to use. A TCP connection attempt does, and how it fails is a useful clue.

## Three outcomes

| Result  | What happened             | Where to look first       |
| ------- | ------------------------- | ------------------------- |
| open    | The handshake completed   | The application itself    |
| refused | A reset came back         | Is the service listening? |
| timeout | Nothing came back in time | Firewall rules or routing |

These are hints, not proof. A firewall can also be set to answer with a reset.

## The script

It uses only the standard library.

```python file="portcheck.py"
#!/usr/bin/env python3
import socket
import sys


def check(host: str, port: int, timeout: float = 3.0) -> str:
    try:
        with socket.create_connection((host, port), timeout=timeout):
            return "open"
    except ConnectionRefusedError:
        return "refused"
    except TimeoutError:
        return "timeout"
    except OSError as error:
        return f"error: {error}"


def main() -> None:
    if len(sys.argv) < 3:
        sys.exit("usage: portcheck.py HOST PORT [PORT ...]")

    host = sys.argv[1]
    for port in sys.argv[2:]:
        print(f"{host}:{port:<5} {check(host, int(port))}")


if __name__ == "__main__":
    main()
```

## Run it

```bash
python3 portcheck.py 192.0.2.10 22 80 443
```

The address above is reserved for documentation, so replace it with a host of
your own. Only check systems you are allowed to test.
