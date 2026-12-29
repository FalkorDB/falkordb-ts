#!/usr/bin/env bash
# Waits up to 60 seconds until the server in a container answers PING.
# A container counts as started before its server accepts connections.
#
# Usage: scripts/wait-for-server.sh <container> <port>
set -euo pipefail

container=$1
port=$2
deadline=$((SECONDS + 60))

# Matched on the reply: redis-cli also exits with 0 on an error such as LOADING
until reply=$(docker exec "$container" redis-cli -p "$port" ping 2>&1) && [[ $reply == PONG ]]; do
  if ((SECONDS >= deadline)); then
    echo "$container does not answer on port $port: $reply" >&2
    docker logs "$container" >&2
    exit 1
  fi
  sleep 1
done
echo "$container answers on port $port"
