.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara236 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara236 demo

grafico:
	./bin/ara236 grafico assets/grafico.svg

serve:
	./bin/ara236 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara236 grafico /tmp/ara236-grafico-check.svg
	diff assets/grafico.svg /tmp/ara236-grafico-check.svg
	./bin/ara236 demo > /dev/null
	./bin/ara236 analisar exemplo/campanha-exemplo.json > /dev/null

clean:
	rm -rf node_modules dist
