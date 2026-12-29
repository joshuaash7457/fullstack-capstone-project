#!/usr/bin/env bash
# Deploys GiftLink to the Kubernetes namespace of an
# IBM Skills Network Cloud IDE. Usage: bash deploy/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."

: "${SN_ICR_NAMESPACE:?Run this in the Skills Network Cloud IDE}"
prefix="us.icr.io/$SN_ICR_NAMESPACE"
tag="v$(date +%s)"

published="ghcr.io/joshuaash7457/fullstack-capstone-project"

# Reuse the images the CI/CD workflow built and tested. Build them here only if
# they can't be downloaded; the host network avoids npm failures in the lab.
get_image() { # get_image <app> <source folder>
  local image="$prefix/giftlink-$1:$tag"
  if docker pull "$published/giftlink-$1:latest"; then
    docker tag "$published/giftlink-$1:latest" "$image"
  else
    echo "Couldn't download giftlink-$1, so building it here instead."
    docker build --network=host -t "$image" "$2"
  fi
  docker push "$image"
}

get_image backend giftlink-backend
get_image frontend giftlink-frontend
get_image sentiment sentiment

if ! kubectl get secret giftlink-secrets >/dev/null 2>&1; then
  kubectl create secret generic giftlink-secrets --from-literal=JWT_SECRET="$(openssl rand -hex 32)"
fi

sed -e "s|IMAGE_PREFIX|$prefix|" -e "s|IMAGE_TAG|$tag|" deploy/k8s.yaml | kubectl apply -f -
for app in mongo sentiment backend frontend; do
  kubectl rollout status "deployment/giftlink-$app" --timeout=240s
done

echo "Deployed. Now run: kubectl port-forward service/giftlink-frontend 8080:8080"
