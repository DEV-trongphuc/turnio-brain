#!/usr/bin/env bash
# Gọi thử nhiều địa chỉ, mỗi địa chỉ một lần. Dùng: bash thu-nguon.sh danh-sach.txt
# Mỗi dòng của danh sách: <tên> <địa chỉ>. In: tên | mã | dung lượng | kiểu | chuyển hướng | 110 ký tự đầu.
# Mã 200 chưa phải là dùng được: xem ký tự đầu. 401, 403, trang "Just a moment" thì bỏ nguồn đó, không tìm đường vòng.
set -u
[ -f "${1:-}" ] || { echo "Dùng: bash thu-nguon.sh danh-sach.txt" >&2; exit 2; }
UA="${UA:-TrendReader/1.0}"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; n=0
one() { local r; r=$(curl -s -m 20 --max-filesize 8000000 -A "$UA" -o "$T/$3" -w '%{http_code} | %{size_download} | %{content_type} | %{redirect_url}' -- "$2"); touch "$T/$3"; echo "$1 | $r | $(head -c 110 "$T/$3" | tr '\n\r\0' '   ')"; }
while read -r name url _; do
  [ -n "${url:-}" ] || continue
  case "$url" in http://*|https://*) ;; *) echo "$name | bỏ qua, không phải http"; continue;; esac
  n=$((n+1)); one "$name" "$url" "$n" &
  while [ "$(jobs -rp | wc -l)" -ge 10 ]; do sleep 0.1; done
done < "$1"
wait
