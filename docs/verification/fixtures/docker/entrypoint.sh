#!/bin/sh
echo "starting katasvc as $(id -u)"
exec /svc "$@"
