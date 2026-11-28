---
title: "Running Talos Kubernetes on Old School Hardware"
date: 2026-11-20
lang: EN
summary: "Notes from running Skanida Apps on an immutable Linux cluster with ArgoCD and one small UPS."
draft: false
---

Most school apps end up on a single shared VPS with SSH keys passed around over WhatsApp. For **Skanida Apps**, we wanted something reproducible even though our hardware is mostly repurposed PCs and Proxmox nodes.

## Why Talos Linux

Talos removes SSH, package managers, and shell drift completely. Every node boots from an immutable image and takes its state from a declarative machine config:

```bash
talosctl apply-config --nodes 192.168.21.135 --file controlplane.yaml
```

If a worker node dies or someone messes up a lab PC, replacing it is just booting the ISO and applying the same config.

## Lessons from running it at school

- **Only one node sits on a UPS.** Critical stateful services and ingress need explicit node affinity so a quick breaker trip doesn't corrupt everything.
- **GitOps saves weekends.** Having ArgoCD watch our `infra` repo means deployments happen via `git push`, not `kubectl apply` from someone's laptop.

> Keep the cluster boring so you can spend your energy on the actual product.
