FROM golang:1.27 AS build
RUN apt-get update && apt-get install -y --no-install-recommends zip && rm -rf /var/lib/apt/lists/*
WORKDIR /src
COPY . .
RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    go vet ./... && CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/notes .

FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=build /out/notes /notes
USER nonroot:nonroot
ENTRYPOINT ["/notes"]
