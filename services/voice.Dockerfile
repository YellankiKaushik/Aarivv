FROM python:3.11-slim
WORKDIR /app
ARG COMPONENT=livekit
ARG SDK_VERSION=1.9.7
RUN test -n "$SDK_VERSION" && if [ "$COMPONENT" = "livekit" ]; then pip install --no-cache-dir "livekit-agents[sarvam]==$SDK_VERSION" python-dotenv "sarvamai>=0.1.51" fastapi uvicorn httpx; elif [ "$COMPONENT" = "pipecat" ]; then pip install --no-cache-dir "pipecat-ai[runner,webrtc]==1.15.0" "sarvamai==0.1.52" python-dotenv fastapi uvicorn httpx; else exit 1; fi && pip check
COPY integrations ./integrations
RUN useradd -m -u 10001 aariv && mkdir -p /app/.aariv-data/transport && chown -R aariv:aariv /app/.aariv-data
USER aariv
ENV PYTHONDONTWRITEBYTECODE=1
# No auto-start/paid dispatch. Provide the explicitly armed one-turn command.
ENTRYPOINT ["python"]
CMD ["-c","print('Specify an explicitly approved integration command')"]
