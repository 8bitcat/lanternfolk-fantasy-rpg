# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Lanternfolk har bara en variant.
#   . ios-linux/variant.sh [lanternfolk]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-lanternfolk}
case "$VARIANT" in
  lanternfolk) APPNAMN=Lanternfolk; BUNDLE=io.eightbitcat.lanternfolk; APPID=0000000000; NAMN="Lanternfolk"; SCHEMA=lanternfolk ;;
  *) echo "okänd variant «$VARIANT» (lanternfolk)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
