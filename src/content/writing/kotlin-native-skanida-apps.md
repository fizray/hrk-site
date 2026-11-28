---
title: "Catatan Awal Pindah ke Kotlin Native untuk Skanida Apps"
date: 2026-11-25
lang: ID
summary: "Kenapa kami memilih rewrite ke Jetpack Compose dan memindahkan semua inference ke server."
draft: false
---

Setelah beberapa iterasi di stack cross-platform, kami memutuskan untuk menulis ulang client mobile **Skanida Apps** ke native Kotlin dengan Jetpack Compose dan Material 3.

## Fokus di HP spek pas-pasan

Target pengguna kami sehari-hari adalah HP siswa dengan RAM terbatas. Artinya, semua hal berat harus keluar dari device:

1. **Kamera tetap di device** — CameraX + ML Kit cukup dipakai untuk *framing* dan *crop* wajah supaya payload upload kecil.
2. **Inference di server** — Astra BFF yang menangani proses verifikasi dan log absensi, dengan header kontrak eksplisit `X-Astra-Contract-Version: v1`.

Dengan memisahkan tugas seperti ini, aplikasi di HP tetap enteng saat cold start, dan model di server bisa di-update tanpa memaksa siswa install ulang APK setiap minggu.
