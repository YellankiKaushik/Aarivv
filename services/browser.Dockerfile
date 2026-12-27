FROM python:3.11-slim-bookworm AS proxy
WORKDIR /app
COPY integrations/aariv_bridge.py integrations/browser_review.py integrations/browser_proxy.py ./integrations/
RUN useradd -m -u 10001 aariv
USER aariv
ENV PYTHONDONTWRITEBYTECODE=1
CMD ["python","integrations/browser_proxy.py"]

FROM proxy AS browser
USER root
RUN apt-get update && apt-get install -y --no-install-recommends chromium ca-certificates && rm -rf /var/lib/apt/lists/* && pip install --no-cache-dir browser-use==1.0.9
USER aariv
ENV HOME=/tmp/aariv-home
ENV PYTHONDONTWRITEBYTECODE=1
CMD ["sh","-c","mkdir -p /tmp/aariv-home && python integrations/browser_review.py --url \"$AARIV_BROWSER_URL\" --chrome /usr/bin/chromium"]
