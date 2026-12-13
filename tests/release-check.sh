#!/bin/sh
# Run before publishing. UI glyph coverage is a blocking check for releases.
set -eu
cd "$(dirname "$0")/.."
python3 tests/ui-glyphs.py
for test in tests/*.test.cjs; do node "$test"; done
