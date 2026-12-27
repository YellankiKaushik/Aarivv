"""Separate egress-only service: exact approved public HTTPS CONNECT target."""
import os
from urllib.parse import urlsplit
from browser_review import RestrictedProxy,approved_url,public_addresses

if __name__=='__main__':
    target=approved_url(os.environ.get('AARIV_BROWSER_URL',''))
    host=urlsplit(target).hostname
    with RestrictedProxy(host,public_addresses(host),bind=('172.30.253.2',8080)) as server:
        server.serve_forever()
