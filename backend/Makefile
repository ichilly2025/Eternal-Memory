.PHONY: build deploy clean

build:
	GOOS=linux GOARCH=amd64 CGO_ENABLED=0 go build -tags lambda.norpc -o handlers/sync/bootstrap handlers/sync.go
	GOOS=linux GOARCH=amd64 CGO_ENABLED=0 go build -tags lambda.norpc -o handlers/list/bootstrap handlers/list.go
	GOOS=linux GOARCH=amd64 CGO_ENABLED=0 go build -tags lambda.norpc -o handlers/search/bootstrap handlers/search.go

deploy: build
	sam deploy --guided

clean:
	rm -rf handlers/sync/bootstrap handlers/list/bootstrap handlers/search/bootstrap
