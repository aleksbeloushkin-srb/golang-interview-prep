FROM golang:1.27-alpine AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/svc .

FROM alpine:3.22
COPY --from=build /out/svc /svc
COPY entrypoint.sh /entrypoint.sh
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["/entrypoint.sh"]
