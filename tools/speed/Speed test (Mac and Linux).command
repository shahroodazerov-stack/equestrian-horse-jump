#!/bin/bash
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null; then echo "Please install Python 3 from python.org and start this again."; read -r -n 1; exit 1; fi
python3 -I files/serve.py
