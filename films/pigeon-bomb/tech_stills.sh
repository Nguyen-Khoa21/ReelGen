F="92 118 145 215 246 270 300 380 753 805 910 970 1090 1112 1215 1250 1295 1350 1376 1410 1436 1463 1482 1512 1534 1560 1592 1622"
[ -n "$*" ] && F="$*"
MOD=test_tech STILLS=tech python render.py $F 2>&1 | grep -v shotsInfo | grep -iE "error|warn|done"
