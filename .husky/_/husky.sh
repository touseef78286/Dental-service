#!/bin/sh
# husky.sh
_() {
  [ -n "$HUSKY_PRINT_CMD" ] && printf "husky > %s\n" "$@"
  "$@"
}
