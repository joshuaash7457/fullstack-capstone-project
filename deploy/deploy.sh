#!/usr/bin/env bash
# Builds the images and deploys GiftLink to the Kubernetes namespace of an
# IBM Skills Network Cloud IDE. Usage: bash deploy/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."

: "${SN_ICR_NAMESPACE:?Run this in the Skills Network Cloud IDE}"
prefix="us.icr.io/$SN_ICR_NAMESPACE"
tag="v$(date +%s)"

for app in backend frontend; do
  docker build -t "$prefix/giftlink-$app:$tag" "giftlink-$app"
  docker push "$prefix/giftlink-$app:$tag"
done
docker build -t "$prefix/giftlink-sentiment:$tag" sentiment
docker push "$prefix/giftlink-sentiment:$tag"

if ! kubectl get secret giftlink-secrets >/dev/null 2>&1; then
  kubectl create secret generic giftlink-secrets --from-literal=JWT_SECRET="$(openssl rand -hex 32)"
fi

sed -e "s|IMAGE_PREFIX|$prefix|" -e "s|IMAGE_TAG|$tag|" deploy/k8s.yaml | kubectl apply -f -
for app in mongo sentiment backend frontend; do
  kubectl rollout status "deployment/giftlink-$app" --timeout=240s
done

echo "Deployed. Now run: kubectl port-forward service/giftlink-frontend 8080:8080"
