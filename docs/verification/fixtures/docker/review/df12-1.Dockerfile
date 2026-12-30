FROM golang:latest
WORKDIR /app
ADD . .
RUN go build -o svc .
EXPOSE 8080
CMD ./svc
