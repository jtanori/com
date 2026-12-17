#!/usr/bin/env bash
# Local inventory only: no network, installs, privilege escalation or service checks.
set -u
report() {
  printf '%s: ' "$1"
  shift
  "$@" 2>/dev/null || printf 'unknown\n'
}
report OS grep '^PRETTY_NAME=' /etc/os-release
report Kernel uname -smr
report CPUs nproc
report libc getconf GNU_LIBC_VERSION
report Memory free -h
report Storage df -h . /tmp /dev/shm
for limit in cpu.max memory.max memory.current memory.swap.max; do
  path=/sys/fs/cgroup/$limit
  if [[ -r $path ]]; then report "$limit" cat "$path"; fi
done
printf '\nPATH inventory (not service readiness)\n'
for tool in node npm python3 pip gcc g++ make cmake cargo rustc rustfmt go apt docker postgres psql redis-server chromium ffmpeg convert file ldd readelf; do
  if type -P "$tool" >/dev/null; then state=present; else state=missing; fi
  printf '%-16s %s\n' "$tool" "$state"
done
printf '\nProvisioning: docs/guides/SANDBOX-ENVIRONMENT.md\nServices: docs/guides/SANDBOX-TOOLCHAINS.md\nRust (offline Cargo): docs/guides/SANDBOX-ENVIRONMENT.md#rust-and-offline-cargo-dependencies (scripts/bootstrap_rust_npm.sh)\n'
