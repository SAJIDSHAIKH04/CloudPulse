
import asyncio

from app.services.monitoring import (
    validate_url,
    validate_redirect,
    PublicOnlyResolver,
    check_website
)


def test_blocked_url(url):
    try:
        validate_url(url)
        raise AssertionError(f"FAILED: Unsafe URL was accepted: {url}")

    except ValueError:
        print(f"PASSED: Blocked unsafe URL: {url}")


def test_url_validation():

    unsafe_urls = [
        "http://127.0.0.1/",
        "http://192.168.1.1/",
        "http://169.254.169.254/",
        "http://[::1]/",
        "http://localhost/",
        "ftp://example.com/",
        "https://example.com:8080/"
    ]

    for url in unsafe_urls:
        test_blocked_url(url)

    validate_url("https://example.com/")
    print("PASSED: Public HTTPS URL accepted")


def test_redirect_validation():

    try:
        validate_redirect(
            "https://example.com/",
            "http://127.0.0.1/"
        )

        raise AssertionError("FAILED: Private redirect was accepted")

    except ValueError:
        print("PASSED: Private redirect blocked")


async def test_dns_resolution():

    resolver = PublicOnlyResolver()

    try:
        await resolver.resolve("localhost", 80)

        raise AssertionError("FAILED: Localhost DNS resolution accepted")

    except OSError:
        print("PASSED: Localhost DNS resolution blocked")

    finally:
        await resolver.close()


async def test_public_connection():

    result = await check_website(
        "https://example.com/"
    )

    print("\nPublic website connection:")
    print("Status:", result["status"])
    print("HTTP status:", result["http_status_code"])
    print("Error:", result["error"])

    assert result["status"] == "online", (
        "Public website connection failed"
    )

    print("PASSED: Public HTTPS connection successful")


async def main():

    print("\n--- URL Validation Tests ---")
    test_url_validation()

    print("\n--- Redirect Validation Test ---")
    test_redirect_validation()

    print("\n--- DNS Resolution Test ---")
    await test_dns_resolution()

    print("\n--- Public HTTPS Connection Test ---")
    await test_public_connection()

    print("\nAll SSRF security tests passed!")


if __name__ == "__main__":
    asyncio.run(main())
