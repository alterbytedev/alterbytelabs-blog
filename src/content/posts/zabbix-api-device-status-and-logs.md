---
title: "Read device status and logs from the Zabbix API"
description: "Get device status, active problems, graphs and SLA from Zabbix 7.4 with read-only JSON requests."
pubDatetime: 2026-12-29T01:00:00Z
category: automation
coverText: "ZABBIX API"
tags: [zabbix, api, python, monitoring]
draft: false
---

I wanted to show Zabbix data in another web app: which devices are up, what is
broken now and what happened before. Zabbix can give all of this through one API
endpoint. I tested the read calls on Zabbix 7.4.

The domain, IP address and IDs below are examples, not the real ones.

## The endpoint

Every request is an HTTP `POST` with a JSON body.

| Where your app runs | Endpoint                                         |
| ------------------- | ------------------------------------------------ |
| Internet or cloud   | `https://zabbix.yourcompany.com/api_jsonrpc.php` |
| Internal network    | `http://192.0.2.10:8080/api_jsonrpc.php`         |

If you open the URL in a browser, you will not see data. The browser sends `GET`,
and the API needs `POST`.

The internal address here is plain HTTP, so the token travels without encryption.
Use HTTPS where you can. If the public endpoint is reachable from the internet,
limit the source IP addresses on your WAF or firewall.

## Create a read-only token

1. In **Users → User roles**, create a role of type User. Allow only the `*.get`
   API methods and `sla.getsli`.
2. Create a user group with **Read** permission on only the host groups you need.
3. Create a user just for this integration, with that role and group.
4. In **Users → API tokens**, create a token for that user and set an expiry date.

Keep the token in an environment variable on the server. Do not put it in code, in
a URL or in the browser.

```bash
export ZABBIX_URL="https://zabbix.yourcompany.com/api_jsonrpc.php"
export ZABBIX_TOKEN="your_token_here"
```

## Test the connection

First, ask for the version. This method must be called without a token. Zabbix
rejects it if you send one.

```bash
curl -s "$ZABBIX_URL" -H 'Content-Type: application/json-rpc' \
  -d '{"jsonrpc":"2.0","method":"apiinfo.version","params":{},"id":1}'
```

Then test the token by reading three hosts:

```bash
curl -s "$ZABBIX_URL" \
  -H 'Content-Type: application/json-rpc' \
  -H "Authorization: Bearer $ZABBIX_TOKEN" \
  -d '{"jsonrpc":"2.0","method":"host.get","params":{"output":["hostid","name"],"limit":3},"id":1}'
```

A few rules apply to all calls:

- Many numbers come back as strings, for example `"lastvalue":"1"`. Convert them
  before you calculate.
- Times are Unix timestamps in seconds.
- In my tests, an API error still returned HTTP 200. Always check for an `error`
  field.
- List the fields you need in `output`.

The next examples show only `method` and `params`. The rest of the request is the
same.

## Get device status

Two calls are enough: `host.get` for the hosts and `item.get` for the last values.
Join them by `hostid`.

```json
{
  "method": "host.get",
  "params": {
    "output": ["hostid", "name", "maintenance_status"],
    "selectHostGroups": ["groupid", "name"],
    "filter": { "status": 0 }
  }
}
```

```json
{
  "method": "item.get",
  "params": {
    "output": ["hostid", "key_", "lastvalue", "lastclock"],
    "filter": {
      "key_": [
        "icmpping",
        "icmppingloss",
        "icmppingsec",
        "meraki.device.status"
      ]
    },
    "monitored": true
  }
}
```

My setup uses ping items and Meraki items. Your item keys may be different.

| Item                   | Meaning                                                |
| ---------------------- | ------------------------------------------------------ |
| `icmpping`             | 1 up, 0 down                                           |
| `icmppingloss`         | packet loss in %                                       |
| `icmppingsec`          | latency in seconds, multiply by 1000 for ms            |
| `meraki.device.status` | 0 offline, 1 online, 2 dormant, 3 alerting, 10 unknown |

Do not use `status` from `host.get` as up or down. It only says if monitoring is
enabled (0) or disabled (1).

If a host has no status item, show it as unknown, not down. I also show unknown
when `lastclock` is older than 15 minutes, because the data is stale.

This Python script uses only the standard library:

```python file="device_status.py"
import json, os, time, urllib.request

URL = os.environ["ZABBIX_URL"]
TOKEN = os.environ["ZABBIX_TOKEN"]

def call(method, params):
    body = json.dumps({"jsonrpc": "2.0", "method": method, "params": params, "id": 1}).encode()
    req = urllib.request.Request(URL, body, {
        "Content-Type": "application/json-rpc",
        "Authorization": f"Bearer {TOKEN}",
    })
    with urllib.request.urlopen(req, timeout=30) as r:
        data = json.load(r)
    if "error" in data:   # an API error can still be HTTP 200
        raise RuntimeError(f"{method}: {data['error']['data']}")
    return data["result"]

MERAKI = {"0": "down", "1": "up", "2": "dormant", "3": "alerting"}

def device_status():
    hosts = call("host.get", {
        "output": ["hostid", "name", "maintenance_status"],
        "selectHostGroups": ["name"], "filter": {"status": 0}})
    items = call("item.get", {
        "output": ["hostid", "key_", "lastvalue", "lastclock"],
        "filter": {"key_": ["icmpping", "icmppingloss", "icmppingsec", "meraki.device.status"]},
        "monitored": True})
    by_host = {}
    for i in items:
        by_host.setdefault(i["hostid"], {})[i["key_"]] = i
    now, rows = time.time(), []
    for h in hosts:
        m = by_host.get(h["hostid"], {})
        src = m.get("icmpping") or m.get("meraki.device.status")
        if not src or src["lastclock"] == "0" or now - int(src["lastclock"]) > 900:
            status = "unknown"
        elif src["key_"] == "icmpping":
            status = "up" if src["lastvalue"] == "1" else "down"
        else:
            status = MERAKI.get(src["lastvalue"], "unknown")
        ping = "icmpping" in m
        rows.append({
            "hostid": h["hostid"], "name": h["name"], "status": status,
            "groups": [g["name"] for g in h["hostgroups"]],
            "maintenance": h["maintenance_status"] == "1",
            "loss_pct": float(m["icmppingloss"]["lastvalue"]) if ping else None,
            "latency_ms": round(float(m["icmppingsec"]["lastvalue"]) * 1000, 1) if ping else None,
            "checked_at": int(src["lastclock"]) if src else None})
    return rows
```

## Get active problems and event logs

These logs are Zabbix events: when a problem started and when it recovered. They
are not device syslog.

For active problems I use `trigger.get`, because the result can include the host
name.

```json
{
  "method": "trigger.get",
  "params": {
    "output": ["triggerid", "description", "priority", "lastchange"],
    "filter": { "value": 1 },
    "monitored": true,
    "skipDependent": true,
    "expandDescription": true,
    "selectHosts": ["hostid", "name"],
    "selectLastEvent": ["eventid", "acknowledged"],
    "sortfield": "priority",
    "sortorder": "DESC"
  }
}
```

Severity is 0 Not classified, 1 Information, 2 Warning, 3 Average, 4 High and
5 Disaster.

To read new events only, save the last `eventid` and start from the next one. This
avoids duplicate rows.

```json
{
  "method": "event.get",
  "params": {
    "output": ["eventid", "objectid", "name", "severity", "value", "clock"],
    "source": 0,
    "object": 0,
    "eventid_from": 1001,
    "selectHosts": ["hostid", "name"],
    "sortfield": ["eventid"],
    "sortorder": "ASC",
    "limit": 500
  }
}
```

`value` 1 means a problem and 0 means recovery. When you get a 0, close the open
problem with the same `objectid`. If you get exactly 500 rows, request the next
batch.

## Get data for graphs

First find the `itemid`:

```json
{
  "method": "item.get",
  "params": {
    "output": ["itemid", "name", "key_", "units", "value_type"],
    "hostids": ["<hostid>"],
    "monitored": true
  }
}
```

Then use `history.get` for detailed values:

```json
{
  "method": "history.get",
  "params": {
    "output": ["clock", "value"],
    "itemids": ["<itemid>"],
    "history": 0,
    "time_from": 1798527600,
    "sortfield": "clock",
    "sortorder": "ASC"
  }
}
```

`history` must match the `value_type` of the item. The default is 3 (unsigned
number). With the wrong type, you can get an empty result and no error.

For long ranges, use `trend.get`. It returns hourly minimum, average and maximum
for numeric items. I use it for anything longer than 31 days.

## Get SLA values

Get the SLA list with `sla.get`, then ask for the values:

```json
{
  "method": "sla.getsli",
  "params": { "slaid": "<slaid>", "periods": 7 }
}
```

Read the result as `sli[period][service]`. Use the `periods` and `serviceids`
arrays in the response to match them. `sli` is a percentage, and `uptime`,
`downtime` and `error_budget` are in seconds.

If an SLA is empty, compare its service tag with the tag on the service. They must
match, including upper and lower case.

## Use it in a web app

Do not call Zabbix from the browser, because users can see the token. Let your
backend read Zabbix, store what it needs, and serve the page from your own API.

On Vercel, call the public endpoint from server code only. Do not add the
`NEXT_PUBLIC_` prefix to the token variable. Vercel outbound IP addresses are not
fixed by default, so check this if your WAF filters by source IP.

These are the intervals I suggest:

| Data                              | Interval      |
| --------------------------------- | ------------- |
| Device status and active problems | 60 seconds    |
| New events                        | 30–60 seconds |
| SLA                               | 15 minutes    |
| Host and group list               | 1 hour        |

If your app cannot reach Zabbix, show "data not available". Do not show every
device as down.

## Common errors

| What you see                                  | What to check                                       |
| --------------------------------------------- | --------------------------------------------------- |
| Timeout                                       | Firewall, NAT and allowed IP addresses              |
| HTTP 403 or a block page                      | WAF rules for `POST` to `/api_jsonrpc.php`          |
| `Not authorized.`                             | Token value, and if the WAF removes `Authorization` |
| `must be called without authorization header` | Remove the token from `apiinfo.version`             |
| HTTP 404                                      | The path to `api_jsonrpc.php`                       |
| `[]`                                          | Filter, host group permission, or `history` type    |

## Sources

- [Zabbix API 7.4](https://www.zabbix.com/documentation/7.4/en/manual/api)
- [history.get](https://www.zabbix.com/documentation/7.4/en/manual/api/reference/history/get)
- [sla.getsli](https://www.zabbix.com/documentation/7.4/en/manual/api/reference/sla/getsli)
