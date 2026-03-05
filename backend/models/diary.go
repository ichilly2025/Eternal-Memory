package models

type Diary struct {
	TxHash    string   `json:"tx_hash" dynamodbav:"tx_hash"`
	Author    string   `json:"author" dynamodbav:"author"`
	DiaryID   string   `json:"diary_id" dynamodbav:"diary_id"`
	Title     string   `json:"title" dynamodbav:"title"`
	Content   string   `json:"content" dynamodbav:"content"`
	Tags      []string `json:"tags" dynamodbav:"tags"`
	Timestamp int64    `json:"timestamp" dynamodbav:"timestamp"`
	IsPrivate bool     `json:"is_private" dynamodbav:"is_private"`
}

type SyncRequest struct {
	TxHash    string   `json:"tx_hash"`
	Author    string   `json:"author"`
	DiaryID   string   `json:"diary_id"`
	Title     string   `json:"title"`
	Content   string   `json:"content"`
	Tags      []string `json:"tags"`
	Timestamp int64    `json:"timestamp"`
	IsPrivate bool     `json:"is_private"`
}

type ListRequest struct {
	Author string `json:"author"`
	Limit  int    `json:"limit,omitempty"`
}

type SearchRequest struct {
	Author string   `json:"author"`
	Tags   []string `json:"tags"`
}
