FROM golang:1.27-alpine AS build
ARG SERVICE=api
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/svc ./cmd/$SERVICE

FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=build /out/svc /svc
ENTRYPOINT ["/svc"]
