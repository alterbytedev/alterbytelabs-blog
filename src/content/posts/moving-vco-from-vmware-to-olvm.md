---
title: "Moving a VeloCloud Orchestrator from VMware to OLVM"
description: "Restoring the VM from backup did not work. A clean install and the built-in disaster recovery did."
pubDatetime: 2025-11-13T01:00:00Z
category: virtualization
coverText: "VCO MOVE"
tags: [velocloud, sd-wan, olvm, migration]
draft: false
---

A company in Indonesia was moving from VMware to Oracle Linux Virtualization
Manager (OLVM). One of the VMs was the VeloCloud Orchestrator (VCO), which
manages the whole SD-WAN. It already had a second VCO for disaster recovery (DR).
Moving a VM is normally routine, but this one was the center of the SD-WAN.

## The first try: backup and restore

The migration tools could not copy the VM directly. So we used a third-party
backup tool that supports both platforms. We backed up the VCO on VMware and
restored it on OLVM.

The VM booted, but many services inside the VCO did not run properly. The VCO is a
Linux server with many services on it. For example, port 443 was open, but the web
service behind it did not work and showed many errors. The VM was running, yet the
VCO was not usable.

My guess is that something in the VCO was still tied to the old VM, such as a
UUID or the hardware identity. I did not prove this, and I found no document that
confirms it. We stopped there and changed the plan.

## The plan that worked: replace the DR first

A VCO pair already knows how to copy its data to a new standby. So we did not
need to move the VM at all. We only needed a new, empty VCO on OLVM, and the
product would fill it with the data. This also meant we never had to trust a
restored copy.

1. Install a new VCO on OLVM.
2. Copy the cloud-init settings from the old DR, so the new one gets the same IP
   address.
3. Shut down the old DR, then start the new one. Two machines with the same IP
   address must not run together.
4. Set up DR again from the primary, as for any new standby.
5. Monitor it until the data is complete. We waited one week.
6. Promote the new DR to primary. The old primary, still on VMware, becomes the
   secondary.
7. Replace that one with a clean install on OLVM in the same way, and sync again.

Both VCOs now run on OLVM, and we lost no data.

## What happened to the network

The Edges were not affected. The VCO is only the management plane, so user traffic
does not pass through it.

But there were two limits during the migration:

- We could not make configuration changes.
- Only one VCO was running, so there was no DR if it failed.

The week of waiting is the longest part, so tell the team about these limits
before you start, and plan no SD-WAN changes for that time.

## What to check before you start

- **Version.** The new standby must run the same VCO version as the active one.
- **Time.** Both servers must have the correct time.
- **Address.** Check `network.public.address`. This is the address the Edges use
  to reach the VCO.
- **Backup.** Take one, and confirm the sync is healthy before you promote.
  Promotion is a manual step.
- **Support.** The install guide has a separate procedure and images for KVM. OLVM
  uses KVM, but ask the vendor if your version is supported on it.

Menus and steps can change between versions, so follow the guide for yours.

## Sources

- [Install the Orchestrator (5.2)](https://www.arista.com/en/orchestrator-guide-vc-5-2/sd-wan-5-2-install-velocloud-orchestrator)
- [Configure Orchestrator disaster recovery (6.0)](https://www.arista.com/en/orchestrator-guide-vc-6-0/sd-wan-6-0-configure-orchestrator-disaster-recovery)
- [Orchestrator deployment and monitoring guide (6.4)](https://www.arista.com/en/orchestrator-guide-vc-6-4/sd-wan-6-4-velocloud-orchestrator-deployment-and-monitoring-guide)
