
import asyncio
import aiohttp
import certifi
import ipaddress
import socket
import ssl
import time

from urllib.parse import urlsplit, urljoin


def validate_url(url: str) -> str:

    try:
        parsed = urlsplit(url)

        scheme = parsed.scheme.lower()

        if scheme not in {"http", "https"}:
            raise ValueError("Only HTTP and HTTPS URLs are allowed")

        hostname = parsed.hostname

        if not hostname:
            raise ValueError("URL hostname is missing")

        if parsed.username or parsed.password:
            raise ValueError("URL credentials are not allowed")

        hostname = hostname.lower().rstrip(".")

        if (
            hostname == "localhost"
            or hostname.endswith(".localhost")
        ):
            raise ValueError("Localhost URLs are not allowed")

        port = parsed.port

        expected_port = 443 if scheme == "https" else 80

        if port is not None and port != expected_port:
            raise ValueError(
                "Only standard HTTP port 80 and HTTPS port 443 are allowed"
            )

        try:
            ip = ipaddress.ip_address(hostname)

            if not ip.is_global:
                raise ValueError(
                    "Private or reserved IP addresses are not allowed"
                )

        except ValueError as error:

            if "Private or reserved" in str(error):
                raise

        return url

    except ValueError:
        raise

    except Exception as error:
        raise ValueError("Invalid URL") from error


def validate_redirect(current_url: str, location: str) -> str:

    next_url = urljoin(current_url, location)

    return validate_url(next_url)


class PublicOnlyResolver(aiohttp.abc.AbstractResolver):

    async def resolve(
        self,
        host,
        port=0,
        family=socket.AF_UNSPEC
    ):

        loop = asyncio.get_running_loop()

        try:
            addresses = await loop.getaddrinfo(
                host,
                port,
                family=family,
                type=socket.SOCK_STREAM
            )

        except OSError as error:
            raise OSError(
                f"Unable to resolve hostname: {host}"
            ) from error

        results = []
        seen = set()

        for address in addresses:

            address_family = address[0]
            protocol = address[2]
            ip_string = address[4][0]

            if "%" in ip_string:
                raise OSError(
                    "Scoped IP addresses are not allowed"
                )

            ip = ipaddress.ip_address(ip_string)

            if not ip.is_global:
                raise OSError(
                    "Hostname resolves to a private or reserved IP address"
                )

            normalized_ip = ip.compressed

            if normalized_ip in seen:
                continue

            seen.add(normalized_ip)

            results.append({
                "hostname": host,
                "host": normalized_ip,
                "port": port,
                "family": address_family,
                "proto": protocol,
                "flags": socket.AI_NUMERICHOST
            })

        if not results:
            raise OSError(
                "No valid public IP addresses found"
            )

        return results

    async def close(self):
        pass


async def check_website(url: str):

    start_time = time.perf_counter()

    try:

        current_url = validate_url(url)

        ssl_context = ssl.create_default_context(
            cafile=certifi.where()
        )

        connector = aiohttp.TCPConnector(
            resolver=PublicOnlyResolver(),
            use_dns_cache=False,
            ssl=ssl_context
        )

        timeout = aiohttp.ClientTimeout(total=10)

        async with aiohttp.ClientSession(
            connector=connector,
            timeout=timeout,
            trust_env=False
        ) as session:

            for redirect_count in range(6):

                current_url = validate_url(current_url)

                async with session.get(
                    current_url,
                    allow_redirects=False
                ) as response:

                    status_code = response.status

                    if status_code not in {
                        301, 302, 303, 307, 308
                    }:

                        response_time = round(
                            (time.perf_counter() - start_time) * 1000,
                            2
                        )

                        return {
                            "url": str(response.url),
                            "status": (
                                "online"
                                if status_code < 400
                                else "error"
                            ),
                            "http_status_code": status_code,
                            "response_time_ms": response_time,
                            "error": None
                        }

                    location = response.headers.get("Location")

                    if not location:
                        raise ValueError(
                            "Redirect response has no destination"
                        )

                    if redirect_count == 5:
                        raise ValueError("Too many redirects")

                    current_url = validate_redirect(
                        current_url,
                        location
                    )

        raise ValueError("Redirect could not be completed")

    except ValueError as error:

        return {
            "url": url,
            "status": "offline",
            "http_status_code": None,
            "response_time_ms": None,
            "error": str(error)
        }

    except asyncio.TimeoutError:

        return {
            "url": url,
            "status": "timeout",
            "http_status_code": None,
            "response_time_ms": None,
            "error": "Website request timed out"
        }

    except (aiohttp.ClientError, OSError) as error:

        return {
            "url": url,
            "status": "offline",
            "http_status_code": None,
            "response_time_ms": None,
            "error": str(error)
        }
