FROM golang:1.27-alpine AS build
RUN apk add --no-cache gcc musl-dev zlib-dev
WORKDIR /src
COPY . .
RUN CGO_ENABLED=1 go build -trimpath -ldflags="-s -w" -o /out/svc .

FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=build /out/svc /svc
ENTRYPOINT ["/svc"]
