# Alternative host for the scraper (Railway/Render/Fly). Fetcher mode works
# out of the box; StealthyFetcher (Amazon/Flipkart) additionally needs the
# Scrapling browser deps (`python -m scrapling install`) baked into the image.
FROM python:3.12-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app ./app

EXPOSE 8000
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
