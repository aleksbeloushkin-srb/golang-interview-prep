FROM golang:1.27-alpine AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/svc .

FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=build /out/svc /svc
USER nonroot:nonroot
EXPOSE 8080
HEALTHCHECK --interval=5s --timeout=3s --start-period=5s --retries=3 CMD ["/svc", "healthcheck"]
ENTRYPOINT ["/svc"]
