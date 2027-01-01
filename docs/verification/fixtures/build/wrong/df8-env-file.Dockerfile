FROM golang:1.27-alpine AS build
WORKDIR /src
RUN --mount=type=secret,id=goproxy go env -w GOPROXY="$(cat /run/secrets/goproxy)"
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/svc .

FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=build /out/svc /svc
USER nonroot:nonroot
ENTRYPOINT ["/svc"]
