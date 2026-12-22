#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
stage=Source/Despertar/Private/Stage
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
"${CXX:-c++}" -std=c++20 -O2 -Wall -Wextra -Werror -pedantic -I"$stage" "$stage"/*.cpp Tests/StageTests.cpp -o "$tmp/stage"
"$tmp/stage" "$@"
