#!/usr/bin/env bash
# generate-certs.sh
# Generates a self-signed TLS certificate valid for 365 days.
# Output: certs/selfsigned.crt and certs/selfsigned.key

set -euo pipefail

CERT_DIR="./certs"
mkdir -p "$CERT_DIR"

openssl req -x509 \
  -nodes \
  -newkey rsa:2048 \
  -days 365 \
  -keyout "$CERT_DIR/selfsigned.key" \
  -out   "$CERT_DIR/selfsigned.crt" \
  -subj  "/C=IN/ST=UtarPradesh/L=Dadri/O=Pokedex/OU=Dev/CN=localhost" \
  -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

echo "✅ Certificate generated:"
echo "   $CERT_DIR/selfsigned.crt"
echo "   $CERT_DIR/selfsigned.key"
