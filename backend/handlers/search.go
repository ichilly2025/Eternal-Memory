package main

import (
	"context"
	"diary-backend/services"
	"encoding/json"
	"os"
	"strings"

	"github.com/aws/aws-lambda-go/events"
	"github.com/aws/aws-lambda-go/lambda"
)

var dbService *services.DynamoDBService

func init() {
	tableName := os.Getenv("DYNAMODB_TABLE")
	var err error
	dbService, err = services.NewDynamoDBService(tableName)
	if err != nil {
		panic(err)
	}
}

func handler(ctx context.Context, request events.APIGatewayProxyRequest) (events.APIGatewayProxyResponse, error) {
	headers := map[string]string{
		"Access-Control-Allow-Origin":  "*",
		"Access-Control-Allow-Methods": "GET, OPTIONS",
		"Access-Control-Allow-Headers": "Content-Type",
		"Content-Type":                 "application/json",
	}

	if request.HTTPMethod == "OPTIONS" {
		return events.APIGatewayProxyResponse{
			StatusCode: 200,
			Headers:    headers,
		}, nil
	}

	author := request.QueryStringParameters["author"]
	tagsParam := request.QueryStringParameters["tags"]

	if author == "" || tagsParam == "" {
		return events.APIGatewayProxyResponse{
			StatusCode: 400,
			Headers:    headers,
			Body:       `{"error": "Missing author or tags parameter"}`,
		}, nil
	}

	tags := strings.Split(tagsParam, ",")
	diaries, err := dbService.SearchByTags(author, tags)
	if err != nil {
		return events.APIGatewayProxyResponse{
			StatusCode: 500,
			Headers:    headers,
			Body:       `{"error": "Failed to search diaries"}`,
		}, nil
	}

	body, _ := json.Marshal(map[string]interface{}{
		"diaries": diaries,
		"count":   len(diaries),
	})

	return events.APIGatewayProxyResponse{
		StatusCode: 200,
		Headers:    headers,
		Body:       string(body),
	}, nil
}

func main() {
	lambda.Start(handler)
}
