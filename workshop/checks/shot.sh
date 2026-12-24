#!/bin/bash
# shot.sh name query w h
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --user-data-dir='D:\temp\hedwig-owls\chrome' --no-first-run --hide-scrollbars --force-device-scale-factor=${5:-1.5} --window-size=$3,$4 --use-angle=d3d11 --enable-gpu --timeout=${6:-9000} --screenshot="D:\\temp\\hedwig-owls\\eve\\out\\$1.png" "http://localhost:5221/?owls$2" 2>&1 | grep -i "written\|error" | head -3
