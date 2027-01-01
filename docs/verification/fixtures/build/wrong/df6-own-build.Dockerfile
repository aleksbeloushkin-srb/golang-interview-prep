FROM golang:1.27-alpine AS build-api
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -o /out/api ./cmd/api

FROM golang:1.27-alpine AS build-worker
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -o /out/worker ./cmd/worker

FROM gcr.io/distroless/static-debian13:nonroot AS api
COPY --from=build-api /out/api /api
ENTRYPOINT ["/api"]

FROM gcr.io/distroless/static-debian13:nonroot AS worker
COPY --from=build-worker /out/worker /worker
ENTRYPOINT ["/worker"]
