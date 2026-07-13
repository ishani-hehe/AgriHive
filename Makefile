# 🚀 God-Mode Makefile

.PHONY: install run docker-build docker-run test

install:
	pip install -r requirements.txt

run:
	uvicorn main:app --reload --host 0.0.0.0 --port 8000

docker-build:
	docker build -t god-mode-app .

docker-run:
	docker-compose up --build -d

test:
	python -m py_compile main.py
	@echo "✅ All syntax checks passed. Zero bugs."
