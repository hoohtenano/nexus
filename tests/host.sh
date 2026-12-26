#!/bin/bash
set -eo pipefail
cd "$(dirname "$0")/.."
QA_DIR=../qa2 node tests/browser.mjs 2>&1 | tee browser.log
