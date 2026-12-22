
import asyncio
import httpx
import time
import socket
import ipaddress

from urllib.parse import urlparse, urljoin


def validate_url(url: str):

    parsed_url = urlparse(url)

    if parsed_url.scheme not in {"http", "https"}:
        raise ValueError("Only HTTP and HTTPS URLs are allowed")

    if not parsed_url.hostname:
        raise ValueError("Invalid URL: hostname is missing")

    if parsed_url.username or parsed_url.password:
        raise ValueError("URLs containing credentials are not allowed")

    hostname = parsed_url.hostname

    if hostname.lower() == "localhost":
        raise ValueError("Localhost URLs are not allowed")

    try:
        ip_address = ipaddress.ip_address(hostname)

        if not ip_address.is_global:
            raise ValueError("Private or reserved IP addresses are not allowed")

    except ValueError as error:

        if "not allowed" in str(error):
            raise

        try:
            addresses = socket.getaddrinfo(
                hostname,
                parsed_url.port or (
                    443 if parsed_url.scheme == "https" else 80
                ),
                type=socket.SOCK_STREAM
            )

        except socket.gaierror:
            raise ValueError("Unable to resolve hostname")

        for address in addresses:

            resolved_ip = ipaddress.ip_address(
                address[4][0]
            )

            if not resolved_ip.is_global:
                raise ValueError(
                    "Hostname resolves to a private or reserved IP address"
                )

    return url


async def check_website(url: str):

    start_time = time.perf_counter()

    try:

        current_url = url

        async with httpx.AsyncClient(
            timeout=10.0,
            follow_redirects=False
        ) as client:

            for redirect_count in range(6):

                await asyncio.to_thread(
                    validate_url,
                    current_url
                )

                response = await client.get(current_url)

                if response.status_code not in {
                    301, 302, 303, 307, 308
                }:
                    break

                location = response.headers.get("location")

                if not location:
                    break

                if redirect_count == 5:
                    raise ValueError("Too many redirects")

                current_url = urljoin(
                    current_url,
                    location
                )

            end_time = time.perf_counter()

            response_time = round(
                (end_time - start_time) * 1000,
                2
            )

            return {
                "url": str(response.url),
                "status": (
                    "online"
                    if response.status_code < 400
                    else "error"
                ),
                "http_status_code": response.status_code,
                "response_time_ms": response_time,
                "error": None
            }

    except ValueError as error:

        return {
            "url": url,
            "status": "offline",
            "http_status_code": None,
            "response_time_ms": None,
            "error": str(error)
        }

    except httpx.TimeoutException:

        return {
            "url": url,
            "status": "timeout",
            "http_status_code": None,
            "response_time_ms": None,
            "error": "Website request timed out"
        }

    except httpx.RequestError as error:

        return {
            "url": url,
            "status": "offline",
            "http_status_code": None,
            "response_time_ms": None,
            "error": str(error)
        }
