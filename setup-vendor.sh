#!/usr/bin/env bash
# Jalankan SEKALI di komputer Anda (yang punya internet), dari dalam folder frontend/.
set -e
mkdir -p js/vendor fonts
echo "Mengunduh Tailwind CSS 3.4.17 ..."
curl -fL -o js/vendor/tailwind.js https://cdn.tailwindcss.com/3.4.17
echo "Tailwind tersimpan: js/vendor/tailwind.js"
echo
echo "LANGKAH MANUAL (font):"
echo "1. Buka https://fonts.google.com/specimen/Inter lalu unduh keluarga font."
echo "   Ambil berkas Inter variable (.woff2) dan simpan sebagai fonts/Inter.woff2"
echo "   (jika hanya ada .ttf, konversi ke woff2 di https://transfonter.org)."
echo "2. Buka https://fonts.google.com/icons lalu unduh Material Symbols (Outlined, variable)."
echo "   Simpan berkas variable .woff2 sebagai fonts/MaterialSymbolsOutlined.woff2"
echo "   (jika hanya ada .ttf, konversi ke woff2 dengan cara yang sama)."
