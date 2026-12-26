#!/usr/bin/env bash
# O `pnpm apk`, no PC: gera o APK de release, com o JavaScript embutido, que instala e abre sem o Metro, e o copia
# para `apps/mobile/release/livro-caixa-<versão>.apk`. Aponta para o Firebase de verdade: a variável dos emuladores
# vai como `false`. O prebuild só aplica o `app.config.ts` à pasta `android` (fora do Git) e não a apaga. Assina com
# a chave de `release/`, cuja senha vem do `RELEASE_KEYSTORE_PASSWORD` do `.env`.
#
# Por padrão, só `arm64-v8a`, a arquitetura dos celulares: cada uma soma ~40 MB de bibliotecas nativas (OCR e
# PDFium incluídos), e as `x86` servem só ao emulador. `pnpm apk --all-abis` gera o APK com as quatro do
# `gradle.properties`. O Gradle aplica o `-PreactNativeArchitectures` como `abiFilters`, que também filtra as
# bibliotecas prontas das dependências.
#
# Antes do prebuild, avisa quando há pacotes atrás da versão que o SDK do Expo espera, e gera o APK assim mesmo.
set -euo pipefail

ARCHITECTURES=arm64-v8a
for arg in "$@"; do
  case "$arg" in
    --all-abis) ARCHITECTURES=armeabi-v7a,arm64-v8a,x86,x86_64 ;;
    *)
      echo "Opção desconhecida: $arg. Uso: pnpm apk [--all-abis]" >&2
      exit 1
      ;;
  esac
done

cd "$(dirname "$0")/../apps/mobile"
# `false`, e não `unset`: o passo do bundle relê o `apps/mobile/.env`, de onde uma variável ausente voltaria; uma já
# definida no ambiente vence.
export EXPO_PUBLIC_USE_FIREBASE_EMULATOR=false

KEYSTORE=release/livro-caixa.keystore
RELEASE_KEYSTORE_PASSWORD=$(sed -n 's/^RELEASE_KEYSTORE_PASSWORD=//p' .env 2>/dev/null || true)
if [ ! -f "$KEYSTORE" ] || [ -z "$RELEASE_KEYSTORE_PASSWORD" ]; then
  echo "Falta a chave de release: apps/mobile/$KEYSTORE e o RELEASE_KEYSTORE_PASSWORD no apps/mobile/.env." >&2
  exit 1
fi
export RELEASE_KEYSTORE_PASSWORD

# Com CI=1 o Expo não oferece corrigir: só o stdin fechado não basta, porque ele decide perguntar pelo stdout.
if ! expo_check=$(CI=1 npx expo install --check </dev/null 2>&1); then
  echo "$expo_check" >&2
  # Sem internet o comando também falha: só o texto separa os dois casos.
  if [[ $expo_check == *'Found outdated dependencies'* ]]; then
    echo 'Aviso: há pacotes atrás da versão que o SDK do Expo espera. Para atualizar: npx expo install --fix, em apps/mobile.' >&2
  else
    echo 'Aviso: não deu para conferir as versões dos pacotes do Expo (sem internet?).' >&2
  fi
fi

npx expo prebuild --platform android --no-install
(cd android && ./gradlew assembleRelease -PreactNativeArchitectures="$ARCHITECTURES")

APK="release/livro-caixa-$(node -p "require('./package.json').version").apk"
cp android/app/build/outputs/apk/release/app-release.apk "$APK"
echo "APK: $(pwd)/$APK"
