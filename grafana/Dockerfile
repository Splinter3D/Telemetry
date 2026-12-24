# syntax=docker/dockerfile:1
# Grafana without its browser fingerprinting (see remove-fingerprint.sh). Build context: the
# repository root.
FROM grafana/grafana-oss:13.0.2
USER root
COPY grafana/remove-fingerprint.sh /tmp/remove-fingerprint.sh
RUN sh /tmp/remove-fingerprint.sh /usr/share/grafana && rm /tmp/remove-fingerprint.sh
USER grafana
