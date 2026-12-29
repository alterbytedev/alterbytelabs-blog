---
title: "OSPF stopped advertising a route after a VLAN ID change"
description: "On Check Point VSX, editing the VLAN ID was not enough. Deleting and recreating the interface fixed it."
pubDatetime: 2023-08-16T01:00:00Z
category: security
coverText: "VLAN SWAP"
tags: [check-point, vsx, ospf, vlan]
draft: false
---

We had to change the VLAN ID of one interface on a Check Point VSX virtual system.
The IP address and the subnet stayed the same, so I expected a quick change with
no side effects. But after I saved it, the core no longer received the route for
that subnet through OSPF.

The numbers below are examples, not the real ones.

| Setting   | Before         | After          |
| --------- | -------------- | -------------- |
| Interface | `eth1.10`      | `eth1.30`      |
| VLAN ID   | 10             | 30             |
| Subnet    | `192.0.2.0/24` | `192.0.2.0/24` |

## What went wrong

My first change was to edit the VLAN ID on the existing interface. It looked like
a small change, because nothing else moved. The interface was up, but the route
was not advertised to the core, and the subnet could not be reached through OSPF.

## The fix

1. Delete the old VLAN interface.
2. Create a new VLAN interface with the new VLAN ID and the same subnet.

After I did this, the route was advertised to the core again.

The Gaia guide says the same thing: you cannot change the VLAN ID of an existing
VLAN interface. You must delete it and create a new one.

I do not know exactly what stayed wrong inside the system after the first change.
I only know that editing did not work and recreating did.

## Check it on your side

Plan a maintenance window, because the subnet is down while the interface does not
exist. Before you delete it, write down all its settings, including OSPF and
anything else that uses the interface name. It is easy to forget one of them when
you build the new interface.

On VSX, interfaces of a virtual system are normally managed from its object in
SmartConsole, followed by a policy install. Do not add them by hand in Gaia.

Then go to the virtual system in Gaia Clish and check OSPF:

```text
set virtual-system <VSID>
show ospf interfaces
show ospf neighbors
show route
```

The new interface should be in the OSPF list, and the neighbor should be up. Also
check the routing table on the core. That is where we saw the problem.

One note about versions: in R81.20, `vsx_provisioning_tool` has an option to change
a VLAN interface to another one. I did not test it for this case.

## Sources

- [VLAN interfaces, Gaia R81.20](https://sc1.checkpoint.com/documents/R81.20/WebAdminGuides/EN/CP_R81.20_Gaia_AdminGuide/Content/Topics-GAG/VLAN-Interfaces.htm)
- [Interface definitions, VSX R81.20](https://sc1.checkpoint.com/documents/R81.20/WebAdminGuides/EN/CP_R81.20_VSX_AdminGuide/Content/Topics-VSXG/Working-with-Interface-Definitions.htm)
- [OSPF monitoring, Gaia R81.20](https://sc1.checkpoint.com/documents/R81.20/WebAdminGuides/EN/CP_R81.20_Gaia_Advanced_Routing_AdminGuide/Content/Topics-GARG/OSPF-Monitoring.htm)
