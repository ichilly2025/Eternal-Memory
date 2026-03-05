package main

import (
	"context"
	"diary-backend/models"
	"diary-backend/services"
	"encoding/json"
	"os"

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
		"Access-Control-Allow-Methods": "POST, OPTIONS",
		"Access-Control-Allow-Headers": "Content-Type",
		"Content-Type":                 "application/json",
	}

	if request.HTTPMethod == "OPTIONS" {
		return events.APIGatewayProxyResponse{
			StatusCode: 200,
			Headers:    headers,
		}, nil
	}

	var req models.SyncRequest
	if err := json.Unmarshal([]byte(request.Body), &req); err != nil {
		return events.APIGatewayProxyResponse{
			StatusCode: 400,
			Headers:    headers,
			Body:       `{"error": "Invalid request body"}`,
		}, nil
	}

	diary := &models.Diary{
		TxHash:    req.TxHash,
		Author:    req.Author,
		DiaryID:   req.DiaryID,
		Title:     req.Title,
		Content:   req.Content,
		Tags:      req.Tags,
		Timestamp: req.Timestamp,
		IsPrivate: req.IsPrivate,
	}

	if err := dbService.SaveDiary(diary); err != nil {
		return events.APIGatewayProxyResponse{
			StatusCode: 500,
			Headers:    headers,
			Body:       `{"error": "Failed to save diary"}`,
		}, nil
	}

	return events.APIGatewayProxyResponse{
		StatusCode: 200,
		Headers:    headers,
		Body:       `{"success": true}`,
	}, nil
}

func main() {
	lambda.Start(handler)
}
