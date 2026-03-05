package services

import (
	"diary-backend/models"
	"fmt"
	"os"

	"github.com/aws/aws-sdk-go/aws"
	"github.com/aws/aws-sdk-go/aws/session"
	"github.com/aws/aws-sdk-go/service/dynamodb"
	"github.com/aws/aws-sdk-go/service/dynamodb/dynamodbattribute"
)

type DynamoDBService struct {
	client    *dynamodb.DynamoDB
	tableName string
}

func NewDynamoDBService(tableName string) (*DynamoDBService, error) {
	// 从环境变量获取区域，默认使用 Lambda 所在区域
	region := os.Getenv("AWS_REGION")
	if region == "" {
		region = "us-west-2"
	}

	sess, err := session.NewSession(&aws.Config{
		Region: aws.String(region),
	})
	if err != nil {
		return nil, err
	}

	return &DynamoDBService{
		client:    dynamodb.New(sess),
		tableName: tableName,
	}, nil
}

func (s *DynamoDBService) SaveDiary(diary *models.Diary) error {
	av, err := dynamodbattribute.MarshalMap(diary)
	if err != nil {
		return fmt.Errorf("failed to marshal diary: %w", err)
	}

	input := &dynamodb.PutItemInput{
		TableName: aws.String(s.tableName),
		Item:      av,
	}

	_, err = s.client.PutItem(input)
	if err != nil {
		return fmt.Errorf("failed to put item: %w", err)
	}

	return nil
}

func (s *DynamoDBService) ListDiaries(author string, limit int) ([]models.Diary, error) {
	if limit <= 0 {
		limit = 50
	}

	input := &dynamodb.QueryInput{
		TableName:              aws.String(s.tableName),
		KeyConditionExpression: aws.String("author = :author"),
		ExpressionAttributeValues: map[string]*dynamodb.AttributeValue{
			":author": {S: aws.String(author)},
		},
		ScanIndexForward: aws.Bool(false), // 倒序（最新的在前）
		Limit:            aws.Int64(int64(limit)),
	}

	result, err := s.client.Query(input)
	if err != nil {
		return nil, fmt.Errorf("failed to query items: %w", err)
	}

	var diaries []models.Diary
	err = dynamodbattribute.UnmarshalListOfMaps(result.Items, &diaries)
	if err != nil {
		return nil, fmt.Errorf("failed to unmarshal items: %w", err)
	}

	return diaries, nil
}

func (s *DynamoDBService) SearchByTags(author string, tags []string) ([]models.Diary, error) {
	// 先获取所有日记，然后在内存中过滤
	// 注意：这不是最优方案，但 DynamoDB 不支持数组包含查询
	// 生产环境建议使用 ElasticSearch 或为每个标签创建 GSI
	allDiaries, err := s.ListDiaries(author, 1000)
	if err != nil {
		return nil, err
	}

	var filtered []models.Diary
	for _, diary := range allDiaries {
		if containsAnyTag(diary.Tags, tags) {
			filtered = append(filtered, diary)
		}
	}

	return filtered, nil
}

func containsAnyTag(diaryTags, searchTags []string) bool {
	tagSet := make(map[string]bool)
	for _, tag := range diaryTags {
		tagSet[tag] = true
	}

	for _, searchTag := range searchTags {
		if tagSet[searchTag] {
			return true
		}
	}

	return false
}
