FROM golang:1.27-alpine AS modules
WORKDIR /src
COPY go.mod go.sum ./
RUN --mount=type=secret,id=goproxy GOPROXY="$(cat /run/secrets/goproxy)" go mod download

FROM modules AS build
ARG GOPROXY
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/svc .

FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=build /out/svc /svc
ENTRYPOINT ["/svc"]
