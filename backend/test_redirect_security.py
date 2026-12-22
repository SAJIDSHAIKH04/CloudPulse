
import asyncio

from fastapi import FastAPI
from fastapi.responses import RedirectResponse
import uvicorn

from app.services.monitoring import check_website


app = FastAPI()


@app.get("/redirect")
async def redirect():
    return RedirectResponse(
        url="http://127.0.0.1:8000/health",
        status_code=302
    )


async def run_test():

    config = uvicorn.Config(
        app,
        host="127.0.0.1",
        port=9000,
        log_level="warning"
    )

    server = uvicorn.Server(config)

    server_task = asyncio.create_task(server.serve())

    try:

        while not server.started:
            await asyncio.sleep(0.1)

        result = await check_website(
            "http://127.0.0.1:9000/redirect"
        )

        print("\nRedirect security test:")
        print("Status:", result["status"])
        print("HTTP status:", result["http_status_code"])
        print("Error:", result["error"])

    finally:

        server.should_exit = True
        await server_task


asyncio.run(run_test())
