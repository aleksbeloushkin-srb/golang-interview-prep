FROM golang:1.27-alpine AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/svc .

FROM debian:13-slim
ENV DB_PASSWORD=not-a-real-password
ARG CONFIG_TOKEN
RUN echo "config for ${CONFIG_TOKEN:+token}" > /etc/katasvc.conf
COPY --from=build /out/svc /svc
USER 65532:65532
EXPOSE 8080
HEALTHCHECK --interval=2s --timeout=3s --retries=3 CMD curl -f http://localhost:8080/healthz
ENTRYPOINT /svc
