FROM golang:1.27 AS build
WORKDIR /src
COPY . .
RUN apt-get update
RUN apt-get install -y zip
RUN go mod download
RUN --mount=type=cache,target=/go/pkg/mod go vet ./...
RUN CGO_ENABLED=0 go build -o /out/notes .
RUN rm -rf /go/pkg/mod /var/lib/apt/lists/*

FROM debian:13-slim
RUN apt-get update && apt-get install -y ca-certificates
COPY --from=build /out/notes /notes
USER nobody
ENTRYPOINT ["/notes"]
