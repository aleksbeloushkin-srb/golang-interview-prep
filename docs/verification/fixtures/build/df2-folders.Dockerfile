FROM golang:1.27-alpine AS build
ENV GOCACHE=/gocache GOMODCACHE=/gomod
WORKDIR /src
COPY . .
RUN --mount=type=cache,target=/gomod --mount=type=cache,target=/gocache \
    CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/notes .

FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=build /out/notes /notes
ENTRYPOINT ["/notes"]
