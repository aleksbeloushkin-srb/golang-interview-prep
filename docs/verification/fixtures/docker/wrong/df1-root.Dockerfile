FROM golang:1.27-alpine AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/svc .

FROM gcr.io/distroless/static-debian13
COPY --from=build /out/svc /svc
EXPOSE 8080
ENTRYPOINT ["/svc"]
