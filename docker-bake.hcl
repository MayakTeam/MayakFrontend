target "app" {
  context    = "."
  dockerfile = "Dockerfile"
  tags       = ["mayak-frontend:latest"]
}